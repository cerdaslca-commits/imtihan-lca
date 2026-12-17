import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ExternalLink, Play, X } from 'lucide-react'
import { videos, type Video } from '@/data/media'
import { DRIVE_VIDEOS, drivePreview, driveView } from '@/lib/site'
import { easeOut, sectionReveal } from '@/lib/motion'
import { SectionHead } from '@/components/site/Glow'

export type Playable = Pick<Video, 'id' | 'title' | 'orient' | 'thumb'>

export function Player({ v, onClose }: { v: Playable; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])
  const portrait = v.orient === 'portrait'
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: easeOut }}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-[oklch(7%_0.01_168_/_0.96)] p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={v.title}
      onClick={onClose}
    >
      <div className="flex w-full max-w-5xl items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-lg font-semibold uppercase tracking-[0.08em] text-[var(--color-text-primary)]">{v.title}</p>
        <button ref={closeRef} type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--color-border)] hover:border-[var(--color-accent)]" aria-label="Tutup video">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-deep)] shadow-[0_0_90px_-20px_var(--glow-emerald)] ${portrait ? 'aspect-[9/16] h-[78vh] max-w-full' : 'aspect-video w-full max-w-5xl'}`}
      >
        <img src={v.thumb} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm" />
        <iframe src={drivePreview(v.id)} title={v.title} allow="autoplay; fullscreen" allowFullScreen className="relative h-full w-full" />
      </div>
      <a href={driveView(v.id)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex min-h-[44px] items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]">
        Video tidak muncul? Buka di Google Drive <ExternalLink className="h-4 w-4" />
      </a>
    </motion.div>
  )
}

function Card({ v, onPlay, className = '', featured = false }: { v: Video; onPlay: (v: Video) => void; className?: string; featured?: boolean }) {
  const portrait = v.orient === 'portrait'
  return (
    <button
      type="button"
      onClick={() => onPlay(v)}
      className={`lumen-card group flex flex-col overflow-hidden text-left transition-transform duration-300 hover:-translate-y-1 ${className}`}
      aria-label={`Putar video: ${v.title}`}
    >
      <span className={`relative block overflow-hidden ${portrait ? 'aspect-[9/16]' : featured ? 'aspect-video lg:aspect-auto lg:min-h-0 lg:flex-1' : 'aspect-video'}`}>
        <img src={v.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 [filter:brightness(0.82)]" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="relative grid h-14 w-14 place-items-center rounded-full border border-[oklch(97%_0.03_95_/_0.7)] bg-[oklch(12%_0.016_168_/_0.45)] backdrop-blur-sm transition-[box-shadow,background,border-color] duration-300 group-hover:border-[var(--color-accent)] group-hover:bg-[oklch(86%_0.14_88_/_0.2)] group-hover:shadow-[0_0_34px_var(--glow-gold)]">
            <span className="absolute inset-0 rounded-full border border-[var(--color-accent)] opacity-0 group-hover:[animation:pulse-ring_1.6s_ease-out_infinite]" />
            <Play className="h-5 w-5 translate-x-[2px] fill-current" />
          </span>
        </span>
        {v.time && <span className="absolute left-3 top-3 rounded-full bg-[oklch(9%_0.012_168_/_0.75)] px-2.5 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">{v.time} WIB</span>}
      </span>
      <span className="block p-4">
        <span className="block font-display text-[1rem] font-semibold uppercase leading-snug tracking-[0.08em] text-[var(--color-text-primary)] transition-[text-shadow] duration-300 group-hover:[text-shadow:0_0_14px_var(--glow-gold-soft)]">{v.title}</span>
        <span className="mt-1 block text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{portrait ? 'Potret' : 'Lanskap'} · {v.name}</span>
      </span>
    </button>
  )
}

export default function Videos() {
  const [playing, setPlaying] = useState<Video | null>(null)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const land = videos.filter((v) => v.orient === 'landscape')
  const port = videos.filter((v) => v.orient === 'portrait')

  return (
    <motion.section ref={ref} id="video" variants={sectionReveal} initial="hidden" animate={inView ? 'show' : 'hidden'} className="relative scroll-mt-20 border-t border-[var(--color-border-soft)] py-24 md:py-32" aria-labelledby="video-title">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead id="video-title" eyebrow="05 · Video" title="Suara yang terdengar hari itu" lead="Cuplikan pembukaan, tilawah, dan ujian. Video diputar langsung dari Google Drive LCA." align="split" />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {land.map((v, i) => (
            <Card key={v.id} v={v} onPlay={setPlaying} featured={i === 0} className={i === 0 ? 'md:col-span-2 lg:row-span-2' : ''} />
          ))}
        </div>

        <div className="mt-14 flex items-end justify-between gap-4">
          <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>Format potret · siap untuk status</p>
          <span className="hidden text-sm text-[var(--color-text-muted)] sm:block">Geser ke samping →</span>
        </div>
        <ul className="-mx-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0">
          {port.map((v) => (
            <li key={v.id} className="w-[46vw] shrink-0 snap-start sm:w-[30vw] md:w-auto">
              <Card v={v} onPlay={setPlaying} />
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-soft)] pt-8">
          <p className="text-sm text-[var(--color-text-muted)]">17 video lanskap dan 20+ video potret tersimpan di folder dokumentasi.</p>
          <a href={DRIVE_VIDEOS} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald">
            Semua video <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      {createPortal(<AnimatePresence>{playing && <Player v={playing} onClose={() => setPlaying(null)} />}</AnimatePresence>, document.body)}
    </motion.section>
  )
}
