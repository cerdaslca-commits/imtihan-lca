import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'

export type ReelItem = { type: 'img' | 'video'; src: string; poster?: string; alt: string }

/** Media bergerak: foto dengan efek Ken Burns dan klip video yang berputar otomatis, berganti dengan crossfade. */
export function Reel({ items, interval = 4200, className = '', rounded = 'rounded-[18px]', caption = true }: { items: ReelItem[]; interval?: number; className?: string; rounded?: string; caption?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-10% 0px' })
  const [i, setI] = useState(0)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!inView || items.length < 2 || reduce) return
    const cur = items[i]
    const t = window.setTimeout(() => setI((x) => (x + 1) % items.length), cur.type === 'video' ? 6000 : interval)
    return () => window.clearTimeout(t)
  }, [i, inView, items, interval, reduce])

  if (!items.length) return null
  const cur = items[i]
  const dir = i % 2 === 0 ? 1 : -1

  return (
    <div ref={ref} className={`relative overflow-hidden bg-[var(--color-bg-deep)] ${rounded} ${className}`}>
      <AnimatePresence mode="sync">
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}>
          {cur.type === 'video' ? (
            <video src={cur.src} poster={cur.poster} autoPlay={inView} muted loop playsInline preload="metadata" className="h-full w-full object-cover" aria-label={cur.alt} />
          ) : (
            <motion.img
              src={cur.src}
              alt={cur.alt}
              loading="lazy"
              className="h-full w-full object-cover"
              initial={{ scale: 1.12, x: `${dir * 2}%`, y: '1%' }}
              animate={{ scale: 1.02, x: `${-dir * 2}%`, y: '-1%' }}
              transition={{ duration: (interval + 1200) / 1000, ease: [0.25, 0.46, 0.45, 0.94] }}
            />
          )}
        </motion.div>
      </AnimatePresence>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[oklch(9%_0.012_168_/_0.75)] via-transparent to-transparent" />
      {caption && <p className="absolute bottom-3 left-4 right-16 z-10 truncate text-sm text-[var(--color-text-primary)] [text-shadow:0_1px_8px_oklch(0%_0_0_/_0.6)]">{cur.alt}</p>}
      {items.length > 1 && (
        <div className="absolute bottom-3.5 right-4 z-10 flex gap-1.5">
          {items.map((_, k) => (
            <button key={k} type="button" onClick={() => setI(k)} aria-label={`Tampilkan media ${k + 1}`} className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-5 bg-[var(--color-accent)] shadow-[0_0_8px_var(--glow-gold)]' : 'w-1.5 bg-[oklch(97%_0.03_95_/_0.5)] hover:bg-[oklch(97%_0.03_95_/_0.8)]'}`} />
          ))}
        </div>
      )}
    </div>
  )
}

/** Hitung mundur ke tanggal acara. */
export function useCountdown(iso: string) {
  const target = new Date(iso).getTime()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const ms = Math.max(0, target - now)
  return { lewat: target - now <= 0, hari: Math.floor(ms / 864e5), jam: Math.floor((ms / 36e5) % 24), menit: Math.floor((ms / 6e4) % 60), detik: Math.floor((ms / 1e3) % 60) }
}

export function Countdown({ iso, compact = false }: { iso: string; compact?: boolean }) {
  const c = useCountdown(iso)
  if (c.lewat) return <p className="font-display text-lg font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">Hari Imtihan telah tiba</p>
  const units = [
    ['hari', c.hari],
    ['jam', c.jam],
    ['menit', c.menit],
    ['detik', c.detik],
  ] as const
  return (
    <div className="flex gap-2 sm:gap-3" role="timer" aria-label={`${c.hari} hari ${c.jam} jam ${c.menit} menit menuju Imtihan`}>
      {units.map(([l, v]) => (
        <div key={l} className={`flex flex-col items-center rounded-xl border border-[oklch(86%_0.14_88_/_0.35)] bg-[oklch(12%_0.016_168_/_0.7)] backdrop-blur-md ${compact ? 'min-w-[58px] px-2 py-1.5' : 'min-w-[68px] px-3 py-2 sm:min-w-[84px]'}`}>
          <span className={`display tabular-nums leading-none text-gold-glow ${compact ? 'text-[1.6rem]' : 'text-[clamp(1.9rem,5vw,2.75rem)]'}`}>{String(v).padStart(2, '0')}</span>
          <span className="mt-1 text-[0.65rem] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">{l}</span>
        </div>
      ))}
    </div>
  )
}

export function Avatar({ src, nama, size = 56, className = '' }: { src?: string; nama: string; size?: number; className?: string }) {
  const ini = nama
    .replace(/[^A-Za-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
  return src ? (
    <img src={src} alt={`Foto ${nama}`} loading="lazy" style={{ width: size, height: size }} className={`shrink-0 rounded-full object-cover ring-1 ring-[oklch(86%_0.14_88_/_0.45)] ${className}`} />
  ) : (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }} className={`grid shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,var(--color-primary-container),oklch(22%_0.04_120))] font-display font-bold text-[var(--color-accent)] ring-1 ring-[oklch(86%_0.14_88_/_0.35)] ${className}`} aria-hidden>
      {ini || '•'}
    </span>
  )
}
