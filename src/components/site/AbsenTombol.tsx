import { useState } from 'react'
import { CheckCircle2, Loader2, MapPin } from 'lucide-react'
import { toast } from 'sonner'
import { Link } from '@/lib/router'
import { fmtJarak, jamWib, kirimAbsen, type AbsenStatus } from '@/lib/absen'

/**
 * Tombol daftar ulang untuk pemilik link pribadi (kartu peserta / ruang juri).
 * Lokasi tetap diperiksa server; di luar jam registrasi tombol berubah menjadi keterangan.
 */
export function AbsenTombol({ tipe, token, hadir, hadirAt, status, onDone }: { tipe: 'peserta' | 'juri'; token: string; hadir: boolean; hadirAt?: string; status?: AbsenStatus; onDone?: () => void }) {
  const [busy, setBusy] = useState(false)
  if (hadir)
    return (
      <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[oklch(75%_0.15_150_/_0.5)] px-4 text-sm text-[var(--color-success)]">
        <CheckCircle2 className="h-4 w-4" /> Sudah daftar ulang{hadirAt ? ` · ${jamWib(hadirAt)} WIB` : ''}
      </span>
    )
  if (status !== 'buka')
    return (
      <Link to="/absen" className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] px-4 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
        <MapPin className="h-4 w-4" /> {status === 'belum' ? 'Daftar ulang dibuka Ahad 06.30 di lokasi' : 'Daftar ulang digital ditutup'}
      </Link>
    )
  const go = async () => {
    setBusy(true)
    try {
      const h = await kirimAbsen({ tipe, token })
      toast.success(`${h.nama} tercatat hadir pukul ${jamWib(h.waktu)} WIB`, { description: h.jarak != null ? `±${fmtJarak(h.jarak)} dari titik registrasi` : undefined })
      onDone?.()
    } catch (e) {
      toast.error('Daftar ulang belum berhasil', { description: (e as Error).message, duration: 9000 })
    } finally {
      setBusy(false)
    }
  }
  return (
    <button type="button" onClick={go} disabled={busy} className="btn-ghost !min-h-[44px] !px-4">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />} {busy ? 'Membaca lokasi…' : 'Daftar ulang (di lokasi)'}
    </button>
  )
}
