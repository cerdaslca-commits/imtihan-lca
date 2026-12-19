import { useEffect, useState } from 'react'
import { api, ApiError } from '@/lib/api'

export type AbsenStatus = 'belum' | 'buka' | 'tutup' | 'nonaktif'
export type AbsenSetting = { aktif?: boolean; buka: string; tutup: string; lokasi: string; radius: number; lat: number; lng: number }
export type Posisi = { lat: number; lng: number; akurasi: number }
export type HasilAbsen = { ok: true; sudah: boolean; nama: string; nomor: string; waktu: string; jarak: number | null }
export type CekLokasi = { ok: boolean; jarak?: number; akurasi?: number; radius?: number; pesan?: string; status: AbsenStatus; lokasi: string }

/** Error lokasi dari server (di luar radius) membawa jarak untuk ditampilkan. */
export class LuarLokasi extends Error {
  jarak: number | null
  akurasi: number | null
  constructor(msg: string, jarak: number | null, akurasi: number | null) {
    super(msg)
    this.jarak = jarak
    this.akurasi = akurasi
  }
}

const pesanGeo = (e: GeolocationPositionError) =>
  e.code === e.PERMISSION_DENIED
    ? 'Akses lokasi ditolak. Izinkan lokasi untuk situs ini (ketuk ikon gembok/ⓘ di samping alamat web → Izin → Lokasi → Izinkan), lalu coba lagi.'
    : e.code === e.POSITION_UNAVAILABLE
      ? 'Lokasi tidak tersedia. Nyalakan GPS / Lokasi di HP, lalu coba lagi.'
      : 'Lokasi terlalu lama didapat. Nyalakan GPS, dekati jendela, lalu coba lagi.'

/**
 * Ambil posisi perangkat. Memantau beberapa detik dan memakai hasil paling akurat
 * (GPS di dalam gedung sering mulai kasar lalu makin tepat).
 */
export function ambilLokasi(): Promise<Posisi> {
  return new Promise((resolve, reject) => {
    if (!window.isSecureContext) return reject(new Error('Lokasi hanya bisa dibaca lewat alamat https://. Buka imtihan.cerdaslca.or.id/absen.'))
    if (!('geolocation' in navigator)) return reject(new Error('Browser ini tidak mendukung lokasi. Coba Chrome/Safari, atau registrasi di meja resepsionis.'))
    let best: GeolocationPosition | null = null
    let selesai = false
    const t: number[] = []
    const finish = (err?: Error) => {
      if (selesai) return
      selesai = true
      navigator.geolocation.clearWatch(id)
      t.forEach((x) => window.clearTimeout(x))
      if (best) resolve({ lat: best.coords.latitude, lng: best.coords.longitude, akurasi: Math.round(best.coords.accuracy) })
      else reject(err ?? new Error('Lokasi tidak terbaca. Nyalakan GPS lalu coba lagi.'))
    }
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        if (!best || pos.coords.accuracy < best.coords.accuracy) best = pos
        if (pos.coords.accuracy <= 25) finish()
      },
      (e) => {
        if (e.code === e.PERMISSION_DENIED || !best) finish(new Error(pesanGeo(e)))
        else finish()
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    )
    // Setelah 6 detik pakai hasil terbaik yang ada; paling lama 20 detik.
    t.push(window.setTimeout(() => best && finish(), 6000))
    t.push(window.setTimeout(() => finish(new Error('Lokasi terlalu lama didapat. Nyalakan GPS, dekati jendela, lalu coba lagi.')), 20000))
  })
}

/** Kirim registrasi ulang: ambil lokasi lalu kirim ke server. */
export async function kirimAbsen(body: { tipe: 'peserta' | 'panitia' | 'juri'; id?: string; token?: string; nama?: string; jabatan?: string }): Promise<HasilAbsen> {
  const pos = await ambilLokasi()
  try {
    return await api<HasilAbsen>('/api/absen', { method: 'POST', body: JSON.stringify({ ...body, ...pos }) })
  } catch (e) {
    const err = e as ApiError & { data?: unknown }
    if (err.status === 403 && /radius|presisi|lokasi/i.test(err.message)) throw new LuarLokasi(err.message, null, pos.akurasi)
    throw e
  }
}

export async function cekLokasi(): Promise<CekLokasi & Posisi> {
  const pos = await ambilLokasi()
  const r = await api<CekLokasi>('/api/absen/cek', { method: 'POST', body: JSON.stringify(pos) })
  return { ...r, ...pos }
}

export const jamWib = (iso: string) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.') : '')
export const tglJamWib = (iso: string) => (iso ? `${new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).replace('Minggu', 'Ahad')}, pukul ${jamWib(iso)} WIB` : '')
export const fmtJarak = (m: number | null | undefined) => (m == null ? '' : m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`)

/** Jam server (selisih dihitung sekali dari respons server) agar hitung mundur tidak tergantung jam HP. */
export function useJamServer(nowIso: string | undefined) {
  const [offset, setOffset] = useState(0)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (nowIso) setOffset(Date.parse(nowIso) - Date.now())
  }, [nowIso])
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  return now + offset
}

export function sisaWaktu(ms: number) {
  if (ms <= 0) return 'sebentar lagi'
  const j = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const d = Math.floor((ms % 60000) / 1000)
  if (j >= 24) return `${Math.floor(j / 24)} hari ${j % 24} jam`
  if (j > 0) return `${j} jam ${m} menit`
  if (m > 0) return `${m} menit ${d} detik`
  return `${d} detik`
}

/** Status dihitung ulang di perangkat (memakai jam server) agar halaman berubah tepat 06.30 tanpa dimuat ulang. */
export function statusSaatIni(a: Pick<AbsenSetting, 'buka' | 'tutup'>, serverStatus: AbsenStatus, now: number): AbsenStatus {
  if (serverStatus === 'nonaktif') return 'nonaktif'
  if (now < Date.parse(a.buka)) return 'belum'
  if (a.tutup && now > Date.parse(a.tutup)) return 'tutup'
  return 'buka'
}
