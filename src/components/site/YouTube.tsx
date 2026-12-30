import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { ExternalLink, Play, X } from 'lucide-react'
import { cardReveal, easeOut } from '@/lib/motion'
import { GlowText } from '@/components/site/Glow'
import { ytEmbed, ytThumb, ytUrl, type YtImtihan } from '@/data/medsosImtihan'

const fmtTgl = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const fmtDur = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function YtModal({ v, onClose }: { v: YtImtihan; onClose: () => void }) {
  return createPortal(
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: easeOut }} className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-[oklch(7%_0.01_168_/_0.96)] p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={v.judul} onClick={onClose}>
      <div className="flex w-full max-w-5xl items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-lg font-semibold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{v.judul}</p>
        <button type="button" autoFocus onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--color-border)] hover:border-[var(--color-accent)]" aria-label="Tutup video">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div onClick={(e) => e.stopPropagation()} className={`w-full overflow-hidden rounded-xl bg-black shadow-[0_0_80px_-20px_var(--glow-gold)] ${v.short ? 'aspect-[9/16] max-h-[78vh] max-w-[min(440px,100%)]' : 'aspect-video max-w-5xl'}`}>
        <iframe src={ytEmbed(v.id)} title={v.judul} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
      <a href={ytUrl(v.id, v.short)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]">
        Buka di YouTube <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </motion.div>,
    document.body,
  )
}

export function YtCard({ v, onPlay }: { v: YtImtihan; onPlay: () => void }) {
  return (
    <motion.article variants={cardReveal} className="lumen-card group overflow-hidden">
      <button type="button" onClick={onPlay} className="relative block aspect-video w-full overflow-hidden" aria-label={`Putar video: ${v.judul}`}>
        <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,oklch(8%_0.01_168_/_0.85))]" />
        <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#FF0000] text-white shadow-[0_0_30px_-4px_#ff0000] transition-transform group-hover:scale-110">
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </span>
        <span className="absolute bottom-2 left-2 flex gap-1.5">
          {v.ke && <span className="rounded bg-[var(--color-accent)] px-1.5 py-0.5 font-display text-xs font-bold uppercase text-[var(--color-on-accent)]">Imtihan {v.ke}</span>}
          {v.short && <span className="rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">Shorts</span>}
        </span>
        {v.durasi > 0 && <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-xs tabular-nums text-white">{fmtDur(v.durasi)}</span>}
      </button>
      <div className="p-4">
        <p className="font-medium leading-snug text-[var(--color-text-primary)]">
          <GlowText text={v.judul} />
        </p>
        {v.tanggal && <p className="mt-1 text-xs text-[var(--color-text-muted)]">Diunggah {fmtTgl(v.tanggal)}</p>}
        {v.ket && <p className="mt-2 text-sm leading-snug text-[var(--color-text-secondary)]">{v.ket}</p>}
      </div>
    </motion.article>
  )
}

