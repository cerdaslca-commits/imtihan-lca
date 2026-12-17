import { useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Award, Medal, Trophy } from 'lucide-react'
import { byKey } from '@/lib/photos'
import { easeOut, sectionReveal } from '@/lib/motion'
import { GlowText, SectionHead } from '@/components/site/Glow'

const CATS = [
  {
    id: 'tahsin-sekolah',
    label: 'Tahsin Sekolah',
    photo: '124851',
    juara: ['Yenni Ariani', 'Laila Alfisyahr R.', 'Kaynanda Abqori S.'],
    desc: 'Kategori perbaikan bacaan untuk santri usia sekolah. Penilaian menitikberatkan pada makhraj, sifat huruf, dan penerapan tajwid saat membaca.',
  },
  {
    id: 'tahsin-non-sekolah',
    label: 'Tahsin Non Sekolah',
    photo: '124442',
    juara: ['Muhminatun', 'Elli', 'Lisyeu Suparsih'],
    desc: 'Kategori perbaikan bacaan untuk peserta umum dan dewasa: ibu-ibu majelis, bapak-bapak, dan siapa pun yang belajar di luar bangku sekolah.',
  },
  {
    id: 'tahfiz',
    label: 'Tahfizh Juz 30',
    photo: '125206',
    juara: ['Afika Apriliyanti', 'Fathimah Zahra', 'Cantika Azahra A.P.'],
    desc: 'Kategori hafalan Al-Qur’an. Peserta diuji kelancaran dan ketepatan hafalannya, termasuk peserta cilik yang tampil berani di panggung.',
  },
]

const PODIUM = [
  { rank: 'II', idx: 1, label: 'Juara II', icon: Medal, h: 'h-28', tone: 'oklch(85% 0.02 240)' },
  { rank: 'I', idx: 0, label: 'Juara I', icon: Trophy, h: 'h-40', tone: 'var(--color-accent)' },
  { rank: 'III', idx: 2, label: 'Juara III', icon: Award, h: 'h-20', tone: 'oklch(72% 0.1 55)' },
]

const CERTS = ['125442', '130033', '125740', '130352', '130553']

export default function Champions() {
  const [tab, setTab] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const cat = CATS[tab]
  const p = byKey(cat.photo)
  const best = byKey('132058')

  return (
    <motion.section
      id="juara"
      ref={ref}
      variants={sectionReveal}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className="relative scroll-mt-20 overflow-hidden border-t border-[var(--color-border-soft)] py-24 md:py-32"
      aria-labelledby="juara-title"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_70%_0%,oklch(86%_0.14_88_/_0.10),transparent_70%)]" />
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead
          id="juara-title"
          eyebrow="03 · Kategori & juara"
          title="Para juara Imtihan Ke-7"
          lead="Pengumuman juara menjadi momen yang paling ditunggu. Pilih kategori untuk melihat para peraihnya."
          align="split"
        />

        <div role="tablist" aria-label="Kategori lomba" className="mt-12 flex flex-wrap gap-2">
          {CATS.map((c, i) => (
            <button
              key={c.id}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={tab === i}
              aria-controls={`panel-${c.id}`}
              data-active={tab === i}
              onClick={() => setTab(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') setTab((tab + 1) % CATS.length)
                if (e.key === 'ArrowLeft') setTab((tab + CATS.length - 1) % CATS.length)
              }}
              className="chip"
            >
              {c.label}
            </button>
          ))}
        </div>

        <div id={`panel-${cat.id}`} role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-[18px] border border-[var(--color-border-soft)] shadow-[0_30px_80px_-20px_var(--shadow-tint),0_0_70px_-25px_var(--glow-gold)] lg:col-span-7">
            <AnimatePresence mode="popLayout">
              <motion.img
                key={p.key}
                src={p.src}
                alt={p.caption}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: easeOut }}
                className="aspect-[4/3] w-full object-cover"
              />
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[oklch(97%_0.05_92_/_0.12)] to-transparent [animation:shimmer_5s_ease-in-out_infinite]" />
            </div>
          </div>

          <div className="flex flex-col lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div key={cat.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: easeOut }}>
                <p className="eyebrow">Kategori</p>
                <h3 className="display mt-2 text-[clamp(2rem,4vw,3rem)] text-gold-glow">
                  <GlowText text={cat.label} />
                </h3>
                <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
                  <GlowText text={cat.desc} />
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 grid grid-cols-3 items-end gap-3" aria-label={`Podium ${cat.label}`}>
              {PODIUM.map(({ rank, idx, label, icon: Icon, h, tone }) => (
                <div key={rank} className="flex flex-col items-center">
                  <Icon className="h-7 w-7" style={{ color: tone, filter: `drop-shadow(0 0 10px ${tone})` }} aria-hidden />
                  <span className="mt-2 font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">{label}</span>
                  <span className="mt-1 min-h-[2.6em] text-center text-[0.95rem] font-semibold leading-tight text-[var(--color-text-primary)]">{cat.juara[idx]}</span>
                  <motion.div
                    key={cat.id + rank}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.6, ease: easeOut, delay: rank === 'I' ? 0.15 : rank === 'II' ? 0.05 : 0.25 }}
                    className={`mt-3 w-full origin-bottom rounded-t-lg border border-b-0 ${h}`}
                    style={{ borderColor: `color-mix(in oklch, ${tone} 55%, transparent)`, background: `linear-gradient(180deg, color-mix(in oklch, ${tone} 22%, transparent), transparent)`, boxShadow: `0 -10px 30px -12px ${tone}` }}
                  >
                    <span className="display block pt-3 text-center text-[2rem]" style={{ color: tone }}>{rank}</span>
                  </motion.div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-[var(--color-text-muted)]">Setiap juara menerima piala, bingkisan, dan sertifikat penghargaan.</p>
          </div>
        </div>

        <div className="mt-20 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>Penyerahan sertifikat</p>
            <h3 className="display mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] text-luminous">
              <GlowText text="Setiap peserta yang lulus pulang membawa bukti" />
            </h3>
            <p className="mt-4 text-[1rem] leading-relaxed text-[var(--color-text-secondary)]">
              <GlowText text="Satu per satu nama dipanggil ke panggung. Dari peserta cilik hingga ibu-ibu majelis, semuanya menerima sertifikat Imtihan Ke-VII." />
            </p>
            <figure className="mt-6 flex items-center gap-4 rounded-xl border border-[oklch(86%_0.14_88_/_0.35)] bg-[oklch(86%_0.14_88_/_0.05)] p-3">
              <img src={best.src} alt={best.caption} className="h-20 w-20 rounded-lg object-cover" loading="lazy" />
              <figcaption className="text-sm text-[var(--color-text-secondary)]">
                <span className="block font-display font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">Piala Terbaik I</span>
                Juara 1 Tahsin Non Sekolah bersama pendamping
              </figcaption>
            </figure>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:col-span-8">
            {CERTS.map((k, i) => {
              const c = byKey(k)
              return (
                <li key={k} className={`overflow-hidden rounded-xl border border-[var(--color-border-soft)] ${i % 2 ? 'sm:translate-y-6' : ''} ${i > 2 ? 'hidden sm:block' : ''}`}>
                  <img src={c.src} alt={c.caption} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-500 hover:scale-105" />
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </motion.section>
  )
}
