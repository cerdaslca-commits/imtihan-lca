import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, CalendarDays, HeartHandshake, MapPin } from 'lucide-react'
import { heroImage } from '@/data/media'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { easeOut, staggerContainer, wordReveal } from '@/lib/motion'
import { GlowText } from '@/components/site/Glow'
import { Countdown } from '@/components/site/Reel'
import { Logo } from '@/components/site/Brand'

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { data: cfg } = useConfig()
  const a = cfg?.settings.acara
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const edisi8 = (a?.edisi ?? 8) === 8
  const words = ['Haflah', 'Imtihan', `Ke-${a?.edisi ?? 8}`]

  return (
    <section id="top" ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden" aria-labelledby="hero-title">
      <motion.div style={{ y }} className="absolute inset-0 -z-20">
        {edisi8 ? (
          <img src="/media/imtihan-8/besar/imtihan-02.webp" alt="" loading="lazy" className="h-full w-full object-cover brightness-75" />
        ) : <video src="/media/klip/2025-reg.mp4" poster={heroImage} autoPlay muted loop playsInline className="h-full w-full scale-105 object-cover [filter:saturate(0.85)_brightness(0.72)]" aria-hidden />}
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,oklch(12.5%_0.016_168_/_0.6)_0%,oklch(12.5%_0.016_168_/_0.2)_30%,oklch(12.5%_0.016_168_/_0.78)_66%,var(--color-bg)_100%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_0%_100%,oklch(12.5%_0.016_168_/_0.92)_0%,transparent_60%)]" />
      <div aria-hidden className="geo-pattern absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(180deg,transparent,black_70%)]" />

      <motion.div style={{ opacity: fade }} className="mx-auto w-full max-w-[1280px] px-5 pb-14 pt-32 md:px-8 md:pb-20">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeOut }} className="mb-6 flex items-center gap-2.5">
          <Logo k="lca" className="h-12 w-12 md:h-14 md:w-14" />
          <Logo k="gencar" className="h-12 w-12 md:h-14 md:w-14" />
          <Logo k="pendidikan" className="h-12 w-12 md:h-14 md:w-14" />
          <span className="ml-1 text-xs uppercase leading-tight tracking-[0.16em] text-[var(--color-text-muted)]">
            LCA · GENCAR
            <span className="block text-[var(--color-text-secondary)]">Depdik penyelenggara</span>
          </span>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeOut }} className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent)] [animation:pulse-ring_2s_ease-out_infinite]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-accent)]" />
          </span>
          Lembaga Cerdas Al-Qur'an <span className="text-[var(--color-text-muted)]">/</span>
          <span className="text-[var(--color-text-secondary)]">Tahsin & Tahfidz</span>
        </motion.p>
        <motion.h1 id="hero-title" variants={staggerContainer} initial="hidden" animate="show" className="display mt-5 max-w-[14ch] text-[clamp(3.2rem,10vw,8rem)] leading-[0.9] text-luminous">
          {words.map((w, i) => (
            <motion.span key={w} variants={wordReveal} className={`mr-[0.22em] inline-block ${i === 2 ? 'text-gold-glow' : ''}`}>
              <span className="glow-word">{w}</span>
            </motion.span>
          ))}
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6, ease: easeOut }} className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-display text-[clamp(1.1rem,2.2vw,1.45rem)] font-medium uppercase tracking-[0.1em] text-[var(--color-accent)]">
              <GlowText text={`“${a?.tema ?? "Generasi Al-Qur'an Milenial, Generasi Pilihan Handal"}”`} />
            </p>
            <p className="mt-3 max-w-[58ch] text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
              <GlowText text="Ujian tahunan dan perayaan santri GENCAR: dari pemula hingga tahsin dan tahfidz. Daftar, lihat jadwal, kenali dewan juri, dan pantau nilai secara langsung di sini." />
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/daftar" className="btn-ghost">
                Daftar Imtihan <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/donasi" className="btn-ghost emerald">
                <HeartHandshake className="h-4 w-4" /> Dukung acara
              </Link>
            </div>
          </div>
          <div className="grid gap-4 lg:col-span-5">
            {a && <Countdown iso={a.tanggalISO} />}
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border-soft)] bg-[var(--color-border-soft)]">
              <div className="bg-[oklch(14%_0.018_166_/_0.88)] p-4 backdrop-blur-md">
                <dt className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                  <CalendarDays className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Waktu
                </dt>
                <dd className="mt-1.5 font-display text-lg font-semibold uppercase tracking-[0.04em]">{a?.tanggalTeks ?? '—'}</dd>
                <dd className="text-sm text-[var(--color-text-secondary)]">Pukul {a?.jam}</dd>
              </div>
              <div className="bg-[oklch(14%_0.018_166_/_0.88)] p-4 backdrop-blur-md">
                <dt className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Tempat
                </dt>
                <dd className="mt-1.5 font-display text-lg font-semibold uppercase tracking-[0.04em]">{edisi8 ? 'Kancab LCA 3 Cimahi' : a?.tempat ?? '—'}</dd>
                <dd className="text-sm text-[var(--color-text-secondary)]">{edisi8 ? 'Padasuka, Cimahi Tengah' : a?.alamat}</dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
