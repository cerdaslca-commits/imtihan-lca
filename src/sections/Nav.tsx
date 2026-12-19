import { useEffect, useState } from 'react'
import { HeartHandshake, Menu, UserPlus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { logoImage } from '@/data/media'
import { easeOut } from '@/lib/motion'
import { Link, usePath } from '@/lib/router'
import { ShareButtons } from '@/components/site/Share'

export const NAV_LINKS = [
  { to: '/tentang', label: 'Tentang', long: 'Tentang Imtihan' },
  { to: '/kepesertaan', label: 'Syarat', long: 'Kepesertaan & syarat' },
  { to: '/jadwal', label: 'Jadwal', long: 'Jadwal Imtihan' },
  { to: '/sistem-pengujian', label: 'Sistem Ujian', long: 'Sistem ujian & penilaian' },
  { to: '/dewan-juri', label: 'Juri', long: 'Dewan juri' },
  { to: '/santri', label: 'Santri', long: 'Profil santri' },
  { to: '/juara', label: 'Juara', long: 'Para juara & nilai' },
  { to: '/sejarah', label: 'Sejarah', long: 'Sejarah Imtihan' },
  { to: '/medsos', label: 'Medsos', long: 'Imtihan di medsos LCA' },
]
const MORE_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/absen', label: 'Registrasi ulang' },
  { to: '/hasil', label: 'Papan nilai' },
  { to: '/dokumentasi-2025', label: 'Dokumentasi Ke-7' },
  { to: '/panitia-imtihan', label: 'Panitia' },
]

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path.startsWith(to))

export default function Nav() {
  const path = usePath()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])
  useEffect(() => setOpen(false), [path])

  const solid = scrolled || path !== '/'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color,backdrop-filter] duration-300 print:hidden ${
        solid ? 'border-b border-[var(--color-border-soft)] bg-[oklch(12.5%_0.016_168_/_0.78)] backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8" aria-label="Navigasi utama">
        <Link to="/" className="group flex items-center gap-3" aria-label="Web Imtihan LCA, ke beranda">
          <span className="relative grid h-11 w-11 shrink-0 place-items-center">
            <span className="absolute inset-0 rounded-full bg-[var(--glow-gold-soft)] opacity-60 blur-md transition-opacity duration-300 group-hover:opacity-100" />
            <img src={logoImage} alt="Logo Lembaga Cerdas Al-Qur'an" className="relative h-11 w-11 rounded-full ring-1 ring-[oklch(86%_0.14_88_/_0.5)]" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[1.05rem] font-bold uppercase tracking-[0.16em] text-[var(--color-text-primary)]">Imtihan LCA</span>
            <span className="mt-1 block font-display text-[0.7rem] font-medium uppercase tracking-[0.2em] text-[var(--color-accent)]">Lembaga Cerdas Al-Qur'an</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-0.5 xl:flex">
          {NAV_LINKS.map((l) => {
            const on = isActive(path, l.to)
            return (
              <li key={l.to}>
                <Link
                  to={l.to}
                  aria-current={on ? 'page' : undefined}
                  className={`relative rounded-full px-2.5 py-2.5 font-display text-[0.84rem] font-semibold uppercase tracking-[0.1em] 2xl:px-3.5 2xl:tracking-[0.14em] transition-colors duration-200 hover:text-[var(--color-text-primary)] hover:[text-shadow:0_0_14px_var(--glow-gold)] ${
                    on ? 'text-[var(--color-accent)] [text-shadow:0_0_14px_var(--glow-gold-soft)]' : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {l.label}
                  {on && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--glow-gold)]" />}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link to="/donasi" className="btn-ghost emerald hidden !min-h-[42px] !px-4 !py-2 md:inline-flex">
            <HeartHandshake className="h-4 w-4" /> Donasi
          </Link>
          <Link to="/daftar" className="btn-ghost !min-h-[42px] !px-4 !py-2">
            <UserPlus className="h-4 w-4" /> Daftar
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-11 w-11 place-items-center rounded-full border border-[var(--color-border)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)] xl:hidden"
            aria-label="Buka menu"
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: easeOut }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[oklch(9.5%_0.012_168_/_0.97)] px-6 pb-10 pt-5 backdrop-blur-xl xl:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow">Menu</span>
              <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--color-border)]" aria-label="Tutup menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-8 flex flex-col">
              {NAV_LINKS.map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i, duration: 0.35, ease: easeOut }}>
                  <Link
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`flex items-baseline gap-4 border-b border-[var(--color-border-soft)] py-3 font-display text-[1.5rem] font-bold uppercase tracking-[0.05em] ${isActive(path, l.to) ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'}`}
                  >
                    <span className="font-display text-sm text-[var(--color-accent)]">0{i + 1}</span>
                    {l.long}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              {MORE_LINKS.map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="chip inline-flex items-center">
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/daftar" onClick={() => setOpen(false)} className="btn-ghost">
                <UserPlus className="h-4 w-4" /> Daftar Imtihan
              </Link>
              <Link to="/donasi" onClick={() => setOpen(false)} className="btn-ghost emerald">
                <HeartHandshake className="h-4 w-4" /> Infak & hadiah
              </Link>
            </div>
            <div className="mt-auto pt-10">
              <p className="eyebrow mb-4">Bagikan halaman ini</p>
              <ShareButtons compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
