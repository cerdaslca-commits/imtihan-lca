import { useEffect, useRef } from 'react'

const DOTS = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 928.37 + n * 13.1) + 1) / 2)
  return { x: r(1) * 100, y: r(2) * 100, s: 1 + r(3) * 2.2, d: 3 + r(4) * 6, delay: r(5) * 6, gold: r(6) > 0.55 }
})

/** Fixed ambient light: drifting aurora orbs, twinkling dust, and a soft cursor halo. */
export function Ambient() {
  const halo = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = halo.current
    if (!el || window.matchMedia('(pointer: coarse)').matches) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${e.clientX - 260}px, ${e.clientY - 260}px, 0)`
        el.style.opacity = '1'
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-[15vw] top-[10vh] h-[60vh] w-[60vh] rounded-full bg-[oklch(80%_0.15_162_/_0.10)] blur-[110px] [animation:drift-a_22s_ease-in-out_infinite]" />
      <div className="absolute right-[-10vw] top-[45vh] h-[55vh] w-[55vh] rounded-full bg-[oklch(86%_0.14_88_/_0.07)] blur-[120px] [animation:drift-b_26s_ease-in-out_infinite]" />
      <div className="absolute bottom-[-20vh] left-[30vw] h-[50vh] w-[70vh] rounded-full bg-[oklch(70%_0.12_175_/_0.07)] blur-[120px] [animation:drift-a_30s_ease-in-out_infinite]" />
      {DOTS.map((d, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.s,
            height: d.s,
            background: d.gold ? 'var(--color-accent)' : 'var(--color-primary)',
            boxShadow: `0 0 ${d.s * 4}px ${d.gold ? 'var(--glow-gold)' : 'var(--glow-emerald)'}`,
            animation: `twinkle ${d.d}s ease-in-out ${d.delay}s infinite`,
          }}
        />
      ))}
      <div
        ref={halo}
        className="absolute left-0 top-0 h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-500"
        style={{ background: 'radial-gradient(circle, oklch(86% 0.14 88 / 0.07) 0%, oklch(80% 0.15 162 / 0.05) 35%, transparent 70%)' }}
      />
    </div>
  )
}
