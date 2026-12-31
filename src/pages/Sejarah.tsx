import GaleriImtihan from './GaleriImtihan'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, CalendarDays, MapPin, Play, Sparkles, Trophy } from 'lucide-react'
import { Link } from '@/lib/router'
import { easeOut } from '@/lib/motion'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText } from '@/components/site/Glow'
import { Reel } from '@/components/site/Reel'
import { Player } from '@/sections/Videos'
import { SEJARAH, type Tahun } from '@/data/sejarah'
import { YT_IMTIHAN, ytThumb, type YtImtihan } from '@/data/medsosImtihan'
import { YtModal } from '@/components/site/YouTube'

const VIDEO_2024 = { id: '1JF9TxSXkYmX2J1in0UVSA1AKEzJQB8Ls', title: 'Haflah Imtihan 2024', orient: 'landscape' as const, thumb: '/media/klip/2025-samb.webp' }

function Kosong({ y }: { y: Tahun }) {
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[18px] border border-[var(--color-border-soft)] bg-[radial-gradient(80%_80%_at_50%_40%,oklch(22%_0.05_160),var(--color-bg-deep))]">
      <div aria-hidden className="geo-pattern absolute inset-0 opacity-80 [animation:drift-a_18s_ease-in-out_infinite]" />
      <motion.span initial={{ scale: 0.9, opacity: 0.4 }} animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.5, 1, 0.5] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="display relative text-[clamp(4rem,12vw,8rem)] text-gold-glow">
        {y.tahun}
      </motion.span>
      <p className="absolute bottom-4 text-sm text-[var(--color-text-muted)]">Dokumentasi tahun ini sedang dikumpulkan</p>
    </div>
  )
}

export default function Sejarah() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const [aktif, setAktif] = useState(SEJARAH[0].tahun)
  const [play, setPlay] = useState(false)
  const [yt, setYt] = useState<YtImtihan | null>(null)

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAktif((e.target as HTMLElement).dataset.tahun!)), { rootMargin: '-45% 0px -50% 0px' })
    listRef.current?.querySelectorAll('[data-tahun]').forEach((el) => io.observe(el))
    const h = window.location.hash.slice(1)
    if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }), 300)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <PageHeader eyebrow="Sejarah Imtihan" title="Dari panggung kecil ke tradisi tahunan" lead="Sejak 2019, Imtihan menjadi puncak satu tahun belajar santri GENCAR. Gulir untuk menyusuri setiap tahunnya." />

      <nav aria-label="Tahun" className="sticky top-[72px] z-30 border-b border-[var(--color-border-soft)] bg-[oklch(12.5%_0.016_168_/_0.85)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-5 py-2 md:px-8">
          {SEJARAH.map((y) => (
            <a key={y.tahun} href={`#t${y.tahun}`} className={`relative shrink-0 rounded-full px-3.5 py-2 font-display text-sm font-bold tracking-[0.1em] transition-colors ${aktif === y.tahun ? 'text-[var(--color-on-accent)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'}`}>
              {aktif === y.tahun && <motion.span layoutId="th" className="absolute inset-0 -z-10 rounded-full bg-[var(--color-accent)] shadow-[0_0_18px_var(--glow-gold)]" transition={{ duration: 0.35, ease: easeOut }} />}
              {y.tahun}
            </a>
          ))}
        </div>
      </nav>

      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-8">
        <ol ref={listRef} className="relative">
          <span aria-hidden className="absolute bottom-0 left-[11px] top-0 w-px bg-[var(--color-border)] md:left-1/2" />
          <motion.span aria-hidden style={{ scaleY: progress }} className="absolute bottom-0 left-[11px] top-0 w-px origin-top bg-gradient-to-b from-[var(--color-accent)] via-[var(--color-primary)] to-[var(--color-accent)] shadow-[0_0_12px_var(--glow-gold)] md:left-1/2" />
          {SEJARAH.map((y, i) => {
            const kiri = i % 2 === 0
            const media = y.tahun === '2024' ? [] : y.media
            const vids = YT_IMTIHAN.filter((v) => v.tahun === y.tahun)
            const utama = vids.find((v) => !v.short) ?? vids[0]
            return (
              <li key={y.tahun} id={`t${y.tahun}`} data-tahun={y.tahun} className="relative scroll-mt-36 pb-20 pl-10 md:pl-0">
                <span aria-hidden className={`absolute left-0 top-2 grid h-[23px] w-[23px] place-items-center rounded-full border-2 md:left-1/2 md:-translate-x-1/2 ${aktif === y.tahun ? 'border-[var(--color-accent)] bg-[var(--color-accent)] shadow-[0_0_18px_var(--glow-gold)]' : 'border-[var(--color-border)] bg-[var(--color-bg)]'}`}>
                  {y.akanDatang && <Sparkles className="h-3 w-3 text-[var(--color-on-accent)]" />}
                </span>
                <div className="grid gap-8 md:grid-cols-2 md:gap-16">
                  <motion.div initial={{ opacity: 0, x: kiri ? -30 : 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, ease: easeOut }} className={kiri ? 'md:order-1 md:text-right' : 'md:order-2'}>
                    <p className={`display text-[clamp(3.5rem,9vw,6rem)] leading-none ${y.akanDatang ? 'text-gold-glow' : 'text-luminous'}`}>{y.tahun}</p>
                    <p className="eyebrow mt-2">{[y.ke, y.akanDatang ? 'Akan datang' : ''].filter(Boolean).join(' · ') || 'Tonggak'}</p>
                    <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.2rem)] font-bold uppercase leading-tight tracking-[0.04em]">
                      <GlowText text={y.judul} />
                    </h2>
                    <div className={`mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--color-text-secondary)] ${kiri ? 'md:justify-end' : ''}`}>
                      {y.tanggal && (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4 text-[var(--color-accent)]" /> {y.tanggal}
                        </span>
                      )}
                      {y.tempat && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[var(--color-accent)]" /> {y.tempat}
                        </span>
                      )}
                    </div>
                    {y.tema && <p className="mt-3 font-display text-lg font-semibold uppercase tracking-[0.06em] text-[var(--color-accent)]">“{y.tema}”</p>}
                    <p className="mt-4 text-[1.02rem] leading-relaxed text-[var(--color-text-secondary)]">
                      <GlowText text={y.ringkas} />
                    </p>
                    {y.poin && (
                      <ul className={`mt-4 grid gap-1.5 text-sm text-[var(--color-text-muted)] ${kiri ? 'md:justify-items-end' : ''}`}>
                        {y.poin.map((p) => (
                          <li key={p}>• {p}</li>
                        ))}
                      </ul>
                    )}
                    {y.juara && (
                      <div className={`${panelCls} mt-6 p-5 text-left`}>
                        <p className="eyebrow flex items-center gap-2 !text-[0.72rem]">
                          <Trophy className="h-4 w-4" /> Para juara
                        </p>
                        <div className="mt-3 grid gap-3 sm:grid-cols-3">
                          {y.juara.map((j) => (
                            <div key={j.kategori}>
                              <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{j.kategori}</p>
                              <ol className="mt-1 text-sm">
                                {j.nama.map((n, k) => (
                                  <li key={n}>
                                    <span className="font-semibold text-[var(--color-accent)]">{k + 1}.</span> {n}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {y.tahun === '2026' && utama ? (
                      <button type="button" className="btn-ghost mt-6" onClick={() => setYt(utama)}>
                        <Play className="h-4 w-4" /> Tonton video Imtihan Ke-8
                      </button>
                    ) : vids.length > 0 && (
                      <div className={`mt-5 flex flex-wrap items-center gap-2 ${kiri ? 'md:justify-end' : ''}`}>
                        <span className="text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Di YouTube LCA</span>
                        {vids.map((v) => (
                          <button key={v.id} type="button" onClick={() => setYt(v)} title={v.judul} aria-label={`Putar: ${v.judul}`} className="group relative h-12 w-20 overflow-hidden rounded-md border border-[var(--color-border)] hover:border-[#ff0000]">
                            <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                            <span className="absolute inset-0 grid place-items-center bg-black/35 group-hover:bg-black/15">
                              <Play className="h-4 w-4 fill-white text-white" />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {y.link && (
                      <Link to={y.link.to} className="btn-ghost mt-6">
                        {y.link.label} <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: easeOut }} className={kiri ? 'md:order-2' : 'md:order-1'}>
                    {y.tahun === '2026' ? (
                      <GaleriImtihan compact />
                    ) : y.tahun === '2024' ? (
                      <button type="button" onClick={() => setPlay(true)} className="group relative block aspect-video w-full overflow-hidden rounded-[18px] border border-[var(--color-border-soft)]" aria-label="Putar video Haflah Imtihan 2024">
                        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_50%,oklch(30%_0.08_60),var(--color-bg-deep))]" />
                        <div aria-hidden className="geo-pattern absolute inset-0 opacity-70" />
                        <span className="absolute inset-0 grid place-items-center">
                          <span className="grid h-20 w-20 place-items-center rounded-full border border-[var(--color-accent)] bg-[oklch(86%_0.14_88_/_0.15)] shadow-[0_0_40px_var(--glow-gold)] transition-transform group-hover:scale-110">
                            <Play className="h-8 w-8 translate-x-0.5 fill-current text-[var(--color-accent)]" />
                          </span>
                        </span>
                        <span className="absolute bottom-4 left-4 font-display text-lg font-bold uppercase tracking-[0.08em]">Video Haflah Imtihan 2024</span>
                      </button>
                    ) : media.length ? (
                      <Reel items={media} className={y.akanDatang ? 'aspect-[3/4] max-h-[620px]' : 'aspect-video'} interval={3400} />
                    ) : utama ? (
                      <button type="button" onClick={() => setYt(utama)} className="group relative block aspect-video w-full overflow-hidden rounded-[18px] border border-[var(--color-border-soft)]" aria-label={`Putar video: ${utama.judul}`}>
                        <img src={ytThumb(utama.id)} alt="" loading="lazy" className="h-full w-full object-cover [animation:kenburns_14s_ease-in-out_infinite_alternate]" />
                        <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,oklch(8%_0.01_168_/_0.9))]" />
                        <span className="absolute inset-0 grid place-items-center">
                          <span className="grid h-20 w-20 place-items-center rounded-full bg-[#ff0000] shadow-[0_0_40px_-4px_#ff0000] transition-transform group-hover:scale-110">
                            <Play className="h-8 w-8 translate-x-0.5 fill-white text-white" />
                          </span>
                        </span>
                        <span className="absolute bottom-4 left-4 right-4 text-left font-display text-lg font-bold uppercase tracking-[0.06em]">{utama.judul}</span>
                      </button>
                    ) : (
                      <Kosong y={y} />
                    )}
                  </motion.div>
                </div>
              </li>
            )
          })}
        </ol>
        <p className="text-sm text-[var(--color-text-muted)]">Sumber: linimasa Portal LCA, Laporan Departemen Pendidikan 2020–2025, LPJ Haflah Imtihan Ke-7, kanal YouTube LCA, serta dokumentasi panitia. <Link to="/medsos" className="text-[var(--color-accent)] underline">Semua postingan Imtihan di medsos LCA</Link></p>
      </section>
      {createPortal(<AnimatePresence>{play && <Player v={VIDEO_2024} onClose={() => setPlay(false)} />}</AnimatePresence>, document.body)}
      <AnimatePresence>{yt && <YtModal v={yt} onClose={() => setYt(null)} />}</AnimatePresence>
    </>
  )
}
