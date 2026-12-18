import { motion } from 'framer-motion'
import { SOSIAL, type Sosial } from '@/data/sosial'
import { cardReveal, staggerContainer } from '@/lib/motion'
import { GlowText } from '@/components/site/Glow'

/** Logo resmi dari Portal LCA (cerdaslca.org/img/dept). */
export const LOGO = {
  lca: { src: '/media/logo/lca-192.webp', src2: '/media/logo/lca-384.webp', nama: "Lembaga Cerdas Al-Qur'an", singkat: 'LCA' },
  gencar: { src: '/media/logo/gencar-192.webp', src2: '/media/logo/gencar-384.webp', nama: "Gerakan Cerdas Baca Al-Qur'an", singkat: 'GENCAR' },
  pendidikan: { src: '/media/logo/pendidikan-192.webp', src2: '/media/logo/pendidikan-384.webp', nama: 'Departemen Pendidikan', singkat: 'Depdik' },
  muslimah: { src: '/media/logo/muslimah-192.webp', src2: '/media/logo/muslimah-384.webp', nama: 'Departemen Kiprah Muslimah', singkat: 'Depkip' },
  kcc: { src: '/media/logo/kcc-192.webp', src2: '/media/logo/kcc-384.webp', nama: 'Komunitas Kaca Cermin', singkat: 'Kaca Cermin' },
  kcp: { src: '/media/logo/kcp-192.webp', src2: '/media/logo/kcp-384.webp', nama: 'Komunitas Kaca Patri', singkat: 'Kaca Patri' },
  lcaonline: { src: '/media/logo/lca-online-192.webp', src2: '/media/logo/lca-online-384.webp', nama: 'Pembelajaran Al-Qur’an daring LCA', singkat: 'LCA Online' },
} as const
type LogoKey = keyof typeof LOGO

export function Logo({ k, className = 'h-12 w-12', glow = true }: { k: LogoKey; className?: string; glow?: boolean }) {
  const l = LOGO[k]
  return (
    <img
      src={l.src}
      srcSet={`${l.src} 1x, ${l.src2} 2x`}
      alt={`Logo ${l.nama}`}
      width={192}
      height={192}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-full ${glow ? 'shadow-[0_0_24px_-6px_var(--glow-gold)]' : ''} ${className}`}
    />
  )
}

const PEMBANTU: LogoKey[] = ['muslimah', 'kcc', 'kcp', 'lcaonline']

/** Penyelenggara Imtihan: Depdik, dibantu Depkip, Kaca Cermin, Kaca Patri, dan LCA Online. */
export function Penyelenggara({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="flex items-center gap-2">
          <Logo k="pendidikan" className="h-11 w-11" />
          <span className="text-sm leading-tight text-[var(--color-text-secondary)]">
            Penyelenggara
            <span className="block font-medium text-[var(--color-text-primary)]">Depdik LCA</span>
          </span>
        </span>
        <span className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">dibantu</span>
        <span className="flex items-center gap-2">
          {PEMBANTU.map((k) => (
            <span key={k} title={LOGO[k].nama}>
              <Logo k={k} className="h-10 w-10" glow={false} />
            </span>
          ))}
        </span>
      </div>
    )

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="flex flex-col items-center text-center lg:col-span-4">
        <span className="relative">
          <span aria-hidden className="absolute inset-[-18%] rounded-full bg-[var(--glow-gold-soft)] opacity-60 blur-2xl" />
          <Logo k="pendidikan" className="relative h-36 w-36 md:h-44 md:w-44" />
        </span>
        <p className="eyebrow mt-6">Penyelenggara</p>
        <p className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">
          <GlowText text="Departemen Pendidikan" />
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">Depdik · Lembaga Cerdas Al-Qur’an</p>
      </motion.div>
      <div className="lg:col-span-8">
        <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>
          Dibantu oleh
        </p>
        <motion.ul variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {PEMBANTU.map((k) => (
            <motion.li key={k} variants={cardReveal} className="lumen-card flex flex-col items-center p-5 text-center">
              <Logo k={k} className="h-24 w-24" />
              <p className="mt-4 font-display text-lg font-bold uppercase tracking-[0.06em]">
                <GlowText text={LOGO[k].singkat} />
              </p>
              <p className="text-sm text-[var(--color-text-muted)]">{LOGO[k].nama}</p>
            </motion.li>
          ))}
        </motion.ul>
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--color-border-soft)] p-4">
          <Logo k="lca" className="h-14 w-14" />
          <Logo k="gencar" className="h-14 w-14" />
          <p className="min-w-[200px] flex-1 text-sm text-[var(--color-text-secondary)]">
            Di bawah naungan <b className="text-[var(--color-text-primary)]">Lembaga Cerdas Al-Qur’an</b> melalui program <b className="text-[var(--color-text-primary)]">GENCAR</b> (Gerakan Cerdas Baca Al-Qur’an).
          </p>
        </div>
      </div>
    </div>
  )
}

export function SosialIcon({ s, className = 'h-4 w-4' }: { s: Sosial; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={s.path} />
    </svg>
  )
}

/** Deretan tombol medsos resmi LCA (sumber: Portal LCA). */
export function SosialLinks({ keys, size = 'md' }: { keys?: string[]; size?: 'sm' | 'md' }) {
  const list = keys ? SOSIAL.filter((s) => keys.includes(s.key)) : SOSIAL
  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((s) => (
        <li key={s.key}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} Lembaga Cerdas Al-Qur’an`}
            className={`group inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-[border-color,color,box-shadow] hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)] hover:shadow-[0_0_20px_-6px_var(--glow-gold)] ${size === 'sm' ? 'p-1' : 'py-1 pl-1 pr-3.5'}`}
          >
            <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: s.bg, color: s.ink ?? '#fff' }}>
              <SosialIcon s={s} className="h-4 w-4" />
            </span>
            {size === 'md' && (
              <span className="leading-tight">
                <span className="block text-sm font-medium">{s.label}</span>
                {s.followers && <span className="block text-[0.7rem] text-[var(--color-text-muted)]">{s.followers} pengikut</span>}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  )
}
