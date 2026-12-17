import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ExternalLink, Expand, X } from 'lucide-react'
import { photos, type Photo } from '@/data/media'
import { DRIVE_PHOTOS, driveView } from '@/lib/site'
import { cardReveal, easeOut } from '@/lib/motion'
import { SectionHead } from '@/components/site/Glow'

const FILTERS = [
  { id: 'semua', label: 'Semua' },
  { id: 'pembukaan', label: 'Pembukaan' },
  { id: 'ujian', label: 'Ujian' },
  { id: 'juara', label: 'Juara & sertifikat' },
  { id: 'kebersamaan', label: 'Kebersamaan' },
] as const

const STEP = 16

function Lightbox({ list, index, onClose, onNav }: { list: Photo[]; index: number; onClose: () => void; onNav: (d: number) => void }) {
  const p = list[index]
  const [hiRes, setHiRes] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<number | null>(null)

  useEffect(() => {
    setHiRes(null)
    const img = new Image()
    img.onload = () => setHiRes(img.src)
    img.src = p.full
    return () => {
      img.onload = null
    }
  }, [p.full])

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onNav])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: easeOut }}
      className="fixed inset-0 z-[60] flex flex-col bg-[oklch(7%_0.01_168_/_0.96)] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${index + 1} dari ${list.length}: ${p.caption}`}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return
        const dx = e.changedTouches[0].clientX - touch.current
        if (Math.abs(dx) > 50) onNav(dx < 0 ? 1 : -1)
        touch.current = null
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
        <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
          <span className="text-[var(--color-accent)]">{String(index + 1).padStart(2, '0')}</span> / {String(list.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-2">
          <a href={driveView(p.id)} target="_blank" rel="noopener noreferrer" className="hidden min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] px-4 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)] sm:inline-flex">
            Resolusi penuh <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button ref={closeRef} type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--color-border)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
        <AnimatePresence mode="popLayout">
          <motion.img
            key={p.key}
            src={hiRes ?? p.src}
            alt={p.caption}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: easeOut }}
            className="max-h-full max-w-full rounded-lg object-contain shadow-[0_0_80px_-20px_var(--glow-gold)]"
          />
        </AnimatePresence>
        <button type="button" onClick={() => onNav(-1)} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-[var(--color-border)] bg-[oklch(12%_0.016_168_/_0.7)] transition-[border-color,box-shadow] hover:border-[var(--color-accent)] hover:shadow-[0_0_20px_var(--glow-gold-soft)] md:left-6 md:grid" aria-label="Foto sebelumnya">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => onNav(1)} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-[var(--color-border)] bg-[oklch(12%_0.016_168_/_0.7)] transition-[border-color,box-shadow] hover:border-[var(--color-accent)] hover:shadow-[0_0_20px_var(--glow-gold-soft)] md:right-6 md:grid" aria-label="Foto berikutnya">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="flex items-center justify-between gap-4 px-4 pb-5 pt-3 md:px-8">
        <p className="text-[1rem] text-[var(--color-text-primary)]">
          <span className="mr-3 font-display text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">{p.time} WIB</span>
          {p.caption}
        </p>
        <div className="flex gap-2 md:hidden">
          <button type="button" onClick={() => onNav(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--color-border)]" aria-label="Foto sebelumnya">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => onNav(1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--color-border)]" aria-label="Foto berikutnya">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default function Gallery() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('semua')
  const [limit, setLimit] = useState(STEP)
  const [open, setOpen] = useState<number | null>(null)

  const list = useMemo(() => {
    const l = filter === 'semua' ? photos : photos.filter((p) => p.cat === filter)
    return [...l].sort((a, b) => a.key.localeCompare(b.key))
  }, [filter])
  const shown = list.slice(0, limit)
  const counts = useMemo(() => {
    const c: Record<string, number> = { semua: photos.length }
    photos.forEach((p) => (c[p.cat] = (c[p.cat] ?? 0) + 1))
    return c
  }, [])

  const nav = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + list.length) % list.length)), [list.length])
  const close = useCallback(() => setOpen(null), [])

  return (
    <section id="galeri" className="relative scroll-mt-20 border-t border-[var(--color-border-soft)] py-24 md:py-32" aria-labelledby="galeri-title">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead id="galeri-title" eyebrow="04 · Galeri" title="Momen yang terekam" lead="Pilihan foto dari dokumentasi panitia. Ketuk foto untuk melihatnya lebih besar, lalu geser untuk berpindah." align="split" />

        <div className="mt-12 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Saring foto">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              data-active={filter === f.id}
              aria-pressed={filter === f.id}
              onClick={() => {
                setFilter(f.id)
                setLimit(STEP)
              }}
              className="chip inline-flex items-center gap-2"
            >
              {f.label}
              <span className="text-[0.75rem] opacity-70">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        <motion.ul layout className="mt-10 columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.li key={p.key} layout variants={cardReveal} initial="hidden" whileInView="show" exit={{ opacity: 0, scale: 0.95 }} viewport={{ once: true, margin: '-40px' }} className="mb-3 break-inside-avoid md:mb-4">
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block w-full overflow-hidden rounded-xl border border-[var(--color-border-soft)] text-left transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[oklch(86%_0.14_88_/_0.55)] hover:shadow-[0_18px_40px_-12px_var(--shadow-tint),0_0_36px_-8px_var(--glow-gold-soft)]"
                  aria-label={`Buka foto: ${p.caption}`}
                >
                  <img src={p.src} alt={p.caption} loading="lazy" width={p.w} height={p.h} className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[oklch(8%_0.012_168_/_0.92)] to-transparent p-3 pt-10 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <span className="block font-display text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">{p.time} WIB</span>
                    <span className="block text-sm leading-snug text-[var(--color-text-primary)]">{p.caption}</span>
                  </span>
                  <Expand className="absolute right-3 top-3 h-4 w-4 text-[var(--color-text-primary)] opacity-0 drop-shadow transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-soft)] pt-8">
          <p className="text-sm text-[var(--color-text-muted)]">
            Menampilkan {shown.length} dari {list.length} foto pilihan · 162 foto lengkap tersimpan di Google Drive
          </p>
          <div className="flex flex-wrap gap-3">
            {limit < list.length && (
              <button type="button" onClick={() => setLimit((l) => l + STEP)} className="btn-ghost">
                Tampilkan lebih banyak
              </button>
            )}
            <a href={DRIVE_PHOTOS} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald">
              Album lengkap <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {createPortal(<AnimatePresence>{open != null && <Lightbox list={list} index={open} onClose={close} onNav={nav} />}</AnimatePresence>, document.body)}
    </section>
  )
}
