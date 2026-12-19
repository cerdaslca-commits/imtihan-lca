import { useEffect, useState } from 'react'
import { ChevronRight, MapPin } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { jamWib } from '@/lib/absen'

/** Ajakan registrasi ulang digital: tampil sejak 3 hari sebelum dibuka sampai registrasi ditutup. */
export function AbsenBanner({ className = '' }: { className?: string }) {
  const { data: cfg } = useConfig()
  const a = cfg?.settings.absensi
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(t)
  }, [])
  if (!a || a.aktif === false) return null
  const buka = Date.parse(a.buka)
  const tutup = a.tutup ? Date.parse(a.tutup) : buka + 12 * 3600000
  if (now < buka - 3 * 86400000 || now > tutup) return null
  const dibuka = now >= buka
  return (
    <div className={className}>
      <Link
        to="/absen"
        className="group mx-auto flex max-w-[1280px] items-center gap-4 rounded-[16px] border border-[oklch(86%_0.14_88_/_0.45)] bg-[oklch(86%_0.14_88_/_0.08)] p-4 transition-colors hover:bg-[oklch(86%_0.14_88_/_0.14)] md:p-5"
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[var(--color-accent)] text-[var(--color-accent)] shadow-[0_0_18px_var(--glow-gold-soft)]">
          <MapPin className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{dibuka ? 'Registrasi ulang sedang dibuka' : 'Registrasi ulang digital'}</span>
          <span className="block text-sm text-[var(--color-text-secondary)]">
            {dibuka ? `Peserta & panitia: daftar ulang lewat HP di ${a.lokasi}.` : `Dibuka Ahad pukul ${jamWib(a.buka)} WIB, hanya bisa diisi di ${a.lokasi}.`}
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-[var(--color-accent)] transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  )
}
