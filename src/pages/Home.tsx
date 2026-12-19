import { useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ArrowUpRight, BookOpenCheck, CalendarClock, ClipboardList, Gavel, HeartHandshake, History, Medal, Trophy, Users } from 'lucide-react'
import Hero from '@/sections/Hero'
import CTA from '@/sections/CTA'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { cardReveal, fadeUp, staggerContainer } from '@/lib/motion'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { Penyelenggara, SosialLinks } from '@/components/site/Brand'
import { YT_IMTIHAN, type YtImtihan } from '@/data/medsosImtihan'
import { YtCard, YtModal } from '@/components/site/YouTube'
import { Reel } from '@/components/site/Reel'
import { SEJARAH } from '@/data/sejarah'
import { AbsenBanner } from '@/components/site/AbsenBanner'

const NAV = [
  { to: '/tentang', icon: BookOpenCheck, t: 'Maksud & tujuan', d: 'Arti Imtihan, latar belakang, dan tujuan diselenggarakannya.' },
  { to: '/kepesertaan', icon: ClipboardList, t: 'Kepesertaan & syarat', d: 'Kategori, syarat pendaftaran, rujukan guru ngaji, dan tata tertib.' },
  { to: '/jadwal', icon: CalendarClock, t: 'Jadwal & lokasi', d: 'Susunan acara, hitung mundur, alamat, dan denah tempat.' },
  { to: '/sistem-pengujian', icon: Gavel, t: 'Sistem ujian', d: 'Materi ujian dan penilaian otomatis Tahsin & Tahfizh.' },
  { to: '/dewan-juri', icon: Users, t: 'Dewan juri', d: 'Profil setiap juri beserta bidang penilaiannya.' },
  { to: '/santri', icon: Medal, t: 'Profil santri', d: 'Santri peserta Imtihan beserta guru ngaji dan majelisnya.' },
  { to: '/juara', icon: Trophy, t: 'Hasil & juara', d: 'Papan nilai langsung dan para juara dari tahun ke tahun.' },
  { to: '/sejarah', icon: History, t: 'Sejarah Imtihan', d: 'Perjalanan Imtihan sejak 2019 dalam gambar bergerak.' },
]

export default function Home() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const ref = useRef(null)
  const [yt, setYt] = useState<YtImtihan | null>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const k7 = SEJARAH.find((x) => x.tahun === '2025')!
  const reelSejarah = SEJARAH.flatMap((y) => y.media.filter(() => !y.akanDatang).map((m) => ({ ...m, alt: `${y.tahun} · ${m.alt}` })))

  return (
    <>
      <Hero />
      <AbsenBanner className="relative z-10 px-5 pt-8 md:px-8" />

      <section ref={ref} className="relative py-20 md:py-28" aria-labelledby="maksud-title">
        <motion.div variants={staggerContainer} initial="hidden" animate={inView ? 'show' : 'hidden'} className="mx-auto grid max-w-[1280px] gap-12 px-5 md:px-8 lg:grid-cols-12">
          <motion.div variants={fadeUp} className="lg:col-span-6">
            <SectionHead id="maksud-title" eyebrow="Maksud Imtihan" title="Apresiasi dan evaluasi untuk santri GENCAR" />
            <p className="mt-6 text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
              <GlowText text={s?.konten.maksud ?? ''} />
            </p>
            <ul className="mt-6 grid gap-3">
              {(s?.konten.tujuan ?? []).map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[oklch(86%_0.14_88_/_0.6)] font-display text-sm font-bold text-[var(--color-accent)]">{i + 1}</span>
                  <span className="text-[var(--color-text-secondary)]">
                    <GlowText text={t} />
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/tentang" className="btn-ghost emerald mt-8">
              Latar belakang lengkap <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <motion.div variants={fadeUp} className="lg:col-span-6">
            <Reel items={k7.media} className="aspect-[4/5] shadow-[0_30px_80px_-20px_var(--shadow-tint),0_0_70px_-25px_var(--glow-gold)] sm:aspect-[4/3] lg:aspect-[4/5]" />
            <blockquote className="mt-5 border-l-2 border-[var(--color-accent)] pl-4 text-[0.98rem] italic text-[var(--color-text-secondary)]">{s?.konten.dasar}</blockquote>
          </motion.div>
        </motion.div>
      </section>

      <section className="border-t border-[var(--color-border-soft)] py-16 md:py-20" aria-labelledby="penyelenggara-title">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead id="penyelenggara-title" eyebrow="Penyelenggara" title="Diselenggarakan Depdik LCA" lead="Departemen Pendidikan Lembaga Cerdas Al-Qur’an, dibantu Departemen Kiprah Muslimah, Komunitas Kaca Cermin, Komunitas Kaca Patri, dan LCA Online." align="split" />
          <div className="mt-10">
            <Penyelenggara />
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-20 md:py-24" aria-labelledby="peta-title">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead id="peta-title" eyebrow="Semua tentang Imtihan" title="Pilih yang ingin Anda ketahui" align="split">
            <dl className="flex flex-wrap gap-6">
              {[
                ['Pendaftar', cfg?.stats.totalPeserta ?? 0],
                ['Dewan juri', cfg?.stats.totalJuri ?? 0],
                ['Guru ngaji perujuk', cfg?.stats.totalGuru ?? 0],
              ].map(([l, v]) => (
                <div key={l as string}>
                  <dd className="display text-[2.4rem] leading-none text-gold-glow">{v}</dd>
                  <dt className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{l}</dt>
                </div>
              ))}
            </dl>
          </SectionHead>
          <motion.ul variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {NAV.map(({ to, icon: Icon, t, d }) => (
              <motion.li key={to} variants={cardReveal}>
                <Link to={to} className="lumen-card group flex h-full flex-col p-5 transition-transform duration-300 hover:-translate-y-1">
                  <Icon className="h-7 w-7 text-[var(--color-accent)] drop-shadow-[0_0_10px_var(--glow-gold)]" />
                  <span className="mt-4 font-display text-[1.2rem] font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">
                    <GlowText text={t} />
                  </span>
                  <span className="mt-1 flex-1 text-sm leading-snug text-[var(--color-text-muted)]">{d}</span>
                  <ArrowUpRight className="mt-4 h-4 w-4 text-[var(--color-accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      <section className="py-20 md:py-28" aria-labelledby="kat-title">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead id="kat-title" eyebrow={`${s?.acara.nama ?? 'Imtihan'} · Kategori`} title="Tiga kategori ujian" lead="Tahfizh Juz 30 terbuka untuk umum. Setiap peserta mendapat sertifikat, dan para juara mendapat hadiah." align="split" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {(s?.kategori ?? []).map((k) => (
              <Link key={k.kode} to="/kepesertaan" className="lumen-card group p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{k.kode}</span>
                  {k.umum && <span className="rounded-full bg-[oklch(86%_0.14_88_/_0.15)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-accent)]">Terbuka untuk umum</span>}
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-[0.05em] text-[var(--color-text-primary)]">
                  <GlowText text={k.nama} />
                </h3>
                <p className="mt-2 text-[0.98rem] text-[var(--color-text-muted)]">{k.deskripsi}</p>
                <p className="mt-5 font-display text-sm uppercase tracking-[0.14em] text-[var(--color-accent)]">{cfg?.stats.perKategori[k.kode]?.terdaftar ?? 0} pendaftar</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--color-border-soft)] py-20 md:py-28" aria-labelledby="juara-title">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead id="juara-title" eyebrow="Para juara Imtihan Ke-7 · 2025" title="Mereka yang membuka jalan" />
            <div className="mt-8 grid gap-4">
              {k7.juara!.map((j) => (
                <div key={j.kategori} className="lumen-card p-5">
                  <p className="eyebrow !text-[0.72rem]">{j.kategori}</p>
                  <ol className="mt-3 grid gap-1.5">
                    {j.nama.map((n, i) => (
                      <li key={n} className="flex items-center gap-3">
                        <span className="grid h-7 w-7 place-items-center rounded-full font-display text-sm font-bold" style={{ color: ['var(--color-accent)', 'oklch(85% 0.02 240)', 'oklch(72% 0.1 55)'][i], border: '1px solid currentColor' }}>
                          {i + 1}
                        </span>
                        <span className="text-[var(--color-text-primary)]">
                          <GlowText text={n} />
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <Link to="/juara" className="btn-ghost mt-8">
              Hasil & juara <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <Reel
              interval={3600}
              className="aspect-[4/3] shadow-[0_30px_80px_-20px_var(--shadow-tint)]"
              items={[
                { type: 'img', src: '/media/124851.webp', alt: 'Para juara Tahsin Usia Sekolah 2025' },
                { type: 'img', src: '/media/124442.webp', alt: 'Para juara Tahsin Non Sekolah 2025' },
                { type: 'img', src: '/media/125206.webp', alt: 'Para juara Tahfizh Juz 30 2025' },
                { type: 'img', src: '/media/132058.webp', alt: 'Juara 1 Tahsin Non Sekolah bersama pendamping' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-20 md:py-28" aria-labelledby="sejarah-title">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead id="sejarah-title" eyebrow="Sejarah Imtihan" title="Dari Imtihan perdana 2019 hingga Ke-8" lead="Setiap Desember, santri GENCAR naik panggung. Inilah perjalanannya dalam gambar bergerak." align="split" />
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <Reel items={reelSejarah} interval={3200} className="aspect-video lg:col-span-8" />
            <ol className="grid content-start gap-2 lg:col-span-4">
              {SEJARAH.map((y) => (
                <li key={y.tahun}>
                  <Link to={`/sejarah#t${y.tahun}`} className="flex items-center gap-4 rounded-xl border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--color-border)] hover:bg-[oklch(20.5%_0.024_165_/_0.4)]">
                    <span className={`display text-[1.6rem] leading-none ${y.akanDatang ? 'text-gold-glow' : 'text-[var(--color-text-primary)]'}`}>{y.tahun}</span>
                    <span className="text-sm text-[var(--color-text-secondary)]">
                      {y.ke ? `${y.ke} · ` : ''}
                      {y.judul}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--color-border-soft)] py-16 md:py-20" aria-labelledby="medsos-title">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead id="medsos-title" eyebrow="Imtihan di medsos LCA" title="Tonton, sukai, bagikan" lead="Video Imtihan dari kanal YouTube LCA, ditambah akun TikTok, Instagram, dan Facebook resmi." align="split">
            <Link to="/medsos" className="btn-ghost emerald mt-6">
              Semua postingan Imtihan <ArrowUpRight className="h-4 w-4" />
            </Link>
          </SectionHead>
          <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {YT_IMTIHAN.filter((v) => !v.short)
              .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
              .slice(0, 3)
              .map((v) => (
                <YtCard key={v.id} v={v} onPlay={() => setYt(v)} />
              ))}
          </motion.div>
          <div className="mt-6">
            <SosialLinks keys={['youtube', 'tiktok', 'instagram', 'facebook']} />
          </div>
        </div>
        <AnimatePresence>{yt && <YtModal v={yt} onClose={() => setYt(null)} />}</AnimatePresence>
      </section>

      <section className="py-16" aria-label="Donasi">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <Link to="/donasi" className="lumen-card flex flex-wrap items-center justify-between gap-4 p-6">
            <span className="flex items-center gap-4">
              <HeartHandshake className="h-8 w-8 text-[var(--color-accent)]" />
              <span>
                <span className="block font-display text-xl font-bold uppercase tracking-[0.06em]">Infak & hadiah Imtihan</span>
                <span className="text-sm text-[var(--color-text-muted)]">QRIS, Midtrans (kartu, VA bank, e-wallet), atau transfer ke rekening Yayasan Al Kalam.</span>
              </span>
            </span>
            <span className="btn-ghost">Donasi</span>
          </Link>
        </div>
      </section>
      <CTA />
    </>
  )
}
