import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { BookOpenCheck, CalendarClock, HandCoins, Home, Repeat2, Users } from 'lucide-react'
import { byKey } from '@/lib/photos'
import { fadeUp, staggerContainer } from '@/lib/motion'
import { GlowP, GlowText, SectionHead } from '@/components/site/Glow'

const POINTS = [
  { icon: HandCoins, title: 'Gratis', text: 'Pendidikan baca Al-Qur’an tanpa biaya bagi peserta.' },
  { icon: CalendarClock, title: 'Waktu & tempat fleksibel', text: 'Jadwal dan lokasi belajar diatur sendiri oleh peserta.' },
  { icon: Users, title: 'Tanpa batas minimal', text: 'Tidak ada batasan minimal jumlah peserta dalam satu majelis.' },
  { icon: Home, title: 'Guru datang ke majelis', text: 'Guru ngaji ditugaskan ke tiap rumah atau majelis.' },
  { icon: Repeat2, title: '8–10 kali sebulan', text: 'Frekuensi pertemuan yang terjaga sepanjang bulan.' },
  { icon: BookOpenCheck, title: 'Metode bervariasi', text: 'Metode baca disesuaikan dengan kebutuhan peserta.' },
]

export default function About() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const main = byKey('091218')
  const side = byKey('094625')
  return (
    <section id="tentang" ref={ref} className="relative scroll-mt-20 py-24 md:py-32" aria-labelledby="tentang-title">
      <div className="mx-auto grid max-w-[1280px] gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
        <motion.div variants={staggerContainer} initial="hidden" animate={inView ? 'show' : 'hidden'} className="lg:col-span-6">
          <motion.div variants={fadeUp}>
            <SectionHead id="tentang-title" eyebrow="01 · Tentang Imtihan" title="Puncak satu tahun belajar membaca Al-Qur'an" />
          </motion.div>
          <motion.div variants={fadeUp} className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
            <GlowP>Imtihan adalah ujian akhir bagi santri binaan Lembaga Cerdas Al-Qur'an. Di hadapan dewan penguji, setiap santri membuktikan kemajuan bacaannya: kelancaran, makhraj, tajwid, dan hafalan.</GlowP>
            <GlowP>Haflah menjadi perayaannya. Para santri dari majelis di Kota Cimahi, Kabupaten Bandung Barat, dan Kabupaten Bandung berkumpul, diuji, lalu pulang membawa sertifikat. Tahun 2025 menjadi penyelenggaraan yang ketujuh.</GlowP>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-10">
            <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>Program Gencar · Gerakan Cerdas Baca Al-Qur'an</p>
            <ul className="mt-5 grid gap-px overflow-hidden rounded-xl border border-[var(--color-border-soft)] bg-[var(--color-border-soft)] sm:grid-cols-2">
              {POINTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="lumen-card !rounded-none !border-0 p-5">
                  <div className="flex items-start gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--color-primary-container)] text-[var(--color-primary)] shadow-[0_0_18px_var(--glow-emerald-soft)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-[1.05rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-primary)]">
                        <GlowText text={title} />
                      </h3>
                      <p className="mt-1 text-[0.95rem] leading-snug text-[var(--color-text-muted)]">
                        <GlowText text={text} />
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        <div className="relative lg:col-span-6">
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative ml-auto w-[86%] overflow-hidden rounded-[18px] border border-[var(--color-border-soft)] shadow-[0_30px_80px_-20px_var(--shadow-tint),0_0_60px_-20px_var(--glow-emerald)]"
          >
            <img src={main.src} alt={main.caption} className="aspect-[3/4] w-full object-cover" loading="lazy" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[oklch(9.5%_0.012_168_/_0.92)] to-transparent p-5 pt-16">
              <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">{main.time} WIB</span>
              <span className="mt-1 block text-[0.95rem] text-[var(--color-text-primary)]">{main.caption}</span>
            </figcaption>
          </motion.figure>
          <motion.figure
            initial={{ opacity: 0, x: -24 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute -bottom-10 left-0 w-[44%] overflow-hidden rounded-[12px] border border-[oklch(86%_0.14_88_/_0.4)] shadow-[0_20px_60px_-10px_var(--shadow-tint),0_0_40px_-12px_var(--glow-gold)]"
          >
            <img src={side.src} alt={side.caption} className="aspect-[3/4] w-full object-cover" loading="lazy" />
          </motion.figure>
          <div aria-hidden className="absolute -right-4 top-10 hidden h-40 w-px bg-gradient-to-b from-transparent via-[var(--color-accent)] to-transparent shadow-[0_0_12px_var(--glow-gold)] lg:block" />
        </div>
      </div>
    </section>
  )
}
