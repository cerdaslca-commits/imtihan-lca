import { Fragment, useEffect, type ElementType, type ReactNode } from 'react'

/** Splits text into words that glow softly on hover or touch. */
export function GlowText({ text, className = '', wordClass = '' }: { text: string; className?: string; wordClass?: string }) {
  const parts = text.split(/(\s+)/)
  return (
    <span className={className}>
      {parts.map((p, i) =>
        /^\s+$/.test(p) ? (
          <Fragment key={i}>{p}</Fragment>
        ) : (
          <span key={i} className={`glow-word ${wordClass}`}>
            {p}
          </span>
        ),
      )}
    </span>
  )
}

/** Paragraph helper */
export function GlowP({ children, className = '', as: Tag = 'p' }: { children: string; className?: string; as?: ElementType }) {
  return (
    <Tag className={className}>
      <GlowText text={children} />
    </Tag>
  )
}

/** Touch support: lights the word under the finger, fades it out after a moment. */
export function useTouchGlow() {
  useEffect(() => {
    const timers = new Map<Element, number>()
    const light = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y)
      const w = el?.closest('.glow-word')
      if (!w) return
      w.classList.add('is-lit')
      const prev = timers.get(w)
      if (prev) window.clearTimeout(prev)
      timers.set(
        w,
        window.setTimeout(() => {
          w.classList.remove('is-lit')
          timers.delete(w)
        }, 1400),
      )
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') light(e.clientX, e.clientY)
    }
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) light(t.clientX, t.clientY)
    }
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('touchmove', onTouchMove)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])
}

/** Pointer-following light for .lumen-card elements (sets --mx/--my). */
export function useLumenPointer() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.('.lumen-card') as HTMLElement | null
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
}

export function SectionHead({ id, eyebrow, title, lead, align = 'left', children }: { id?: string; eyebrow: string; title: string; lead?: string; align?: 'left' | 'split'; children?: ReactNode }) {
  return (
    <div className={align === 'split' ? 'grid gap-6 md:grid-cols-12 md:items-end' : 'max-w-3xl'}>
      <div className={align === 'split' ? 'md:col-span-7' : ''}>
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden className="h-px w-10 bg-[var(--color-accent)] shadow-[0_0_10px_var(--glow-gold)]" />
          {eyebrow}
        </p>
        <h2 id={id} className="display mt-4 text-[clamp(2.25rem,5vw,3.75rem)] text-luminous">
          <GlowText text={title} />
        </h2>
      </div>
      {(lead || children) && (
        <div className={align === 'split' ? 'md:col-span-5' : 'mt-5'}>
          {lead && <GlowP className="max-w-[60ch] text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">{lead}</GlowP>}
          {children}
        </div>
      )}
    </div>
  )
}
