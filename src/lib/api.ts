import { useCallback, useEffect, useRef, useState } from 'react'
import type { Counts, ErrorType, Jawab, Predikat, Rekap, Rules, NilaiLembar } from '@shared/scoring'

export type Kategori = { kode: string; nama: string; jenis: 'tahsin' | 'tahfiz'; butuhSekolah: boolean; umum: boolean; deskripsi: string }
export type Acara = {
  nama: string
  edisi: number
  tanggalTeks: string
  hijriTeks: string
  tanggalISO: string
  jam: string
  tempat: string
  alamat: string
  tempat2: string
  tema: string
  kontakNama: string
  kontakHp: string
  kontak2Nama: string
  kontak2Hp: string
  kapasitas: string
}
export type JadwalItem = { waktu: string; acara: string; pj: string; tempat: string }
export type PublicSettings = {
  acara: Acara
  pendaftaranDibuka: boolean
  kategori: Kategori[]
  rules: Rules
  metode: 'rata' | 'jumlah'
  jumlahJuri: number
  batasLulus: number
  tampilkanPeringkat: boolean
  tampilkanProfilSantri: boolean
  umumkanJuara: boolean
  kunciPenilaian: boolean
  syarat: string[]
  benefit: string[]
  tataTertib: string[]
  konten: { arti: string; maksud: string; latar: string; dasar: string; tujuan: string[] }
  jadwal: JadwalItem[]
  donasi: { midtrans: string; qris: string; qrisNama: string; bank: { nama: string; nomor: string; atasNama: string }[]; waKonfirmasi: string; waNama: string }
  sosial: { youtube: string; instagram: string; tiktok: string }
  medsosPosts: { url: string; judul: string; tahun: string }[]
  absensi?: { aktif: boolean; buka: string; tutup: string; lat: number; lng: number; radius: number; lokasi: string }
}
export type JuriPublic = { id: string; nama: string; bidang: string; kategori: string[]; foto: string; bio: string }
export type Config = {
  settings: PublicSettings
  errorTypes: ErrorType[]
  tajwidRules: string[]
  tajwidGrades: string[]
  tahfizPoin: { id: string; label: string; desc: string; opsi?: Jawab[]; sebagianLabel?: string }[]
  predikat: Predikat[]
  panitia: { id: string; nama: string; jabatan: string; seksi?: string }[]
  juri: JuriPublic[]
  guru: { id: string; nama: string; kantor: string }[]
  stats: { perKategori: Record<string, { terdaftar: number; dinilai: number }>; totalPeserta: number; totalJuri: number; totalGuru: number; totalSantriLca?: number }
  dokumenTersedia: { soalTahsin: boolean; soalTahfiz: boolean }
  version: number
}
export type SantriPublic = { nomor: string; nama: string; jk: 'L' | 'P'; kategori: string; majelis: string; guru: string; sekolah: string; kecamatan: string; foto: string; hadir: boolean }
export type Lembar = NilaiLembar & { juri: string; bidang: string; counts: Counts; kuis?: Jawab[]; p2?: Jawab[]; p3?: Jawab[]; p4?: Jawab[]; kode: string; tajwidDetail: Record<string, number>; catatan: string; updatedAt: string }
export type { Counts, Rekap, Jawab }

export class ApiError extends Error {
  status: number
  constructor(msg: string, status: number) {
    super(msg)
    this.status = status
  }
}

export async function api<T>(url: string, opts: RequestInit & { key?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { ...(opts.headers as Record<string, string>) }
  if (opts.body && typeof opts.body === 'string' && !headers['Content-Type']) headers['Content-Type'] = 'application/json'
  if (opts.key) headers['x-panitia-key'] = opts.key
  let res: Response
  try {
    res = await fetch(url, { ...opts, headers })
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internet.', 0)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error || `Terjadi kesalahan (${res.status}).`, res.status)
  return data as T
}

export function useLive(onUpdate: () => void) {
  const cb = useRef(onUpdate)
  cb.current = onUpdate
  const [online, setOnline] = useState(true)
  useEffect(() => {
    let t: number | undefined
    let last = 0
    const es = new EventSource('/api/stream')
    es.addEventListener('update', (e) => {
      const v = Number((e as MessageEvent).data)
      setOnline(true)
      if (v !== last) {
        last = v
        window.clearTimeout(t)
        t = window.setTimeout(() => cb.current(), 120)
      }
    })
    es.onerror = () => setOnline(false)
    return () => {
      es.close()
      window.clearTimeout(t)
    }
  }, [])
  return online
}

export function useLiveQuery<T>(url: string | null, key?: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    if (!url) return
    try {
      const d = await api<T>(url, { key })
      setData(d)
      setError(null)
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setLoading(false)
    }
  }, [url, key])
  useEffect(() => {
    setLoading(true)
    load()
  }, [load])
  const online = useLive(load)
  return { data, error, loading, reload: load, online }
}

let configCache: Config | null = null
export function useConfig() {
  const q = useLiveQuery<Config>('/api/config')
  if (q.data) configCache = q.data
  return { ...q, data: q.data ?? configCache }
}

export const waLink = (hp: string, text: string) => `https://wa.me/${hp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`
export const waShare = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`
export const absUrl = (p: string) => `${window.location.origin}${p}`
export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','))
export const fmtHp = (hp: string) => hp.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3')
export const initials = (nama: string) =>
  nama
    .replace(/[^A-Za-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

/** Kecilkan foto di perangkat sebelum diunggah (maks 720px, JPEG). */
export function compressImage(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s)
      c.height = Math.round(img.height * s)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => reject(new Error('Gambar tidak bisa dibaca.'))
    img.src = url
  })
}
