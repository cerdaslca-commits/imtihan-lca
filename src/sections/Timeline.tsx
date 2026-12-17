import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { byKey } from '@/lib/photos'
import { easeOut } from '@/lib/motion'
import { GlowText, SectionHead } from '@/components/site/Glow'

const STEPS = [
  { time: '07.00', title: 'Registrasi peserta', text: 'Peserta dan wali tiba, mengisi daftar hadir, lalu menerima tanda peserta dari panitia.', photo: '070219' },
  { time: '07.15', title: 'Berkumpul di masjid', text: 'Santri putra dan putri menempati shaf masing-masing, panitia mengatur alur giliran ujian.', photo: '071750' },
  { time: '07.30', title: 'Pembukaan & sambutan', text: 'Acara dibuka di panggung Haflah, dilanjutkan sambutan dari pengurus Lembaga Cerdas Al-Qur’an.', photo: '073745' },
  { time: '08.25', title: 'Ujian tilawah di panggung', text: 'Satu per satu peserta membaca di mimbar, disimak langsung oleh dewan juri.', photo: '085511' },
  { time: '08.45', title: 'Ujian tahsin & tahfiz', text: 'Di ruang-ruang penguji, santri diuji kelancaran, makhraj, tajwid, dan hafalannya.', photo: '092202' },
  { time: '10.15', title: 'Foto bersama penguji', text: 'Selepas sesi ujian, para penguji dan panitia berkumpul di panggung.', photo: '101528' },
  { time: '12.45', title: 'Pengumuman juara', text: 'Juara I, II, dan III dari tiga kategori menerima piala dan hadiah.', photo: '124442' },
  { time: '12.53', title: 'Penyerahan sertifikat', text: 'Setiap peserta yang lulus maju ke panggung menerima sertifikat Imtihan.', photo: '125357' },
  { time: '13.07', title: 'Foto bersama per kelompok', text: 'Santri putra dan putri berfoto bersama guru ngaji dan asatidz sebagai penutup.', photo: '131159' },
]

export default function Timeline() {
  const listRef = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  useEffect(() => {
    const items = listRef.current?.querySelectorAll('[data-step]')
    if (!items) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: '-48% 0px -48% 0px' },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])

  const cur = byKey(STEPS[active].photo)

  return (
    <section id="rangkaian" className="relative scroll-mt-20 border-t border-[var(--color-border-soft)] py-24 md:py-32" aria-labelledby="rangkaian-title">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead
          id="rangkaian-title"
          eyebrow="02 · Rangkaian acara"
          title="Dari subuh yang sibuk hingga senyum di panggung"
          lead="Urutan kegiatan sepanjang Ahad, 21 Desember 2025. Jam yang tercantum diambil dari waktu pemotretan dokumentasi."
          align="split"
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <ol ref={listRef} className="relative lg:col-span-6">
            <div aria-hidden className="absolute bottom-2 left-[19px] top-2 w-px bg-[var(--color-border)]" />
            <motion.div
              aria-hidden
              style={{ scaleY: progress }}
              className="absolute bottom-2 left-[19px] top-2 w-px origin-top bg-gradient-to-b from-[var(--color-accent)] via-[var(--color-primary)] to-[var(--color-accent)] shadow-[0_0_12px_var(--glow-gold)]"
            />
            {STEPS.map((s, i) => {
              const on = i === active
              const p = byKey(s.photo)
              return (
                <li key={s.time} data-step={i} className="relative pb-12 pl-16 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={on ? 'step' : undefined}
                    className="group block w-full text-left"
                  >
                    <span
                      className={`absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border font-display text-sm font-bold transition-all duration-300 ${
                        on
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-on-accent)] shadow-[0_0_24px_var(--glow-gold)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] group-hover:border-[oklch(86%_0.14_88_/_0.6)] group-hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={`font-display text-sm font-semibold uppercase tracking-[0.22em] transition-colors ${on ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]'}`}>
                      {s.time} WIB
                    </span>
                    <h3 className={`mt-1 font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-bold uppercase leading-tight tracking-[0.04em] transition-[color,text-shadow] duration-300 ${on ? 'text-luminous' : 'text-[var(--color-text-secondary)]'}`}>
                      <GlowText text={s.title} />
                    </h3>
                    <p className="mt-2 max-w-[52ch] text-[1rem] leading-relaxed text-[var(--color-text-muted)]">
                      <GlowText text={s.text} />
                    </p>
                  </button>
                  <img src={p.src} alt={p.caption} loading="lazy" className="mt-4 aspect-[4/3] w-full rounded-xl border border-[var(--color-border-soft)] object-cover lg:hidden" />
                </li>
              )
            })}
          </ol>

          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28">
              <div className="relative overflow-hidden rounded-[18px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] shadow-[0_30px_80px_-20px_var(--shadow-tint),0_0_70px_-25px_var(--glow-gold)]">
                <div className="relative aspect-[4/5]">
                  <AnimatePresence mode="popLayout">
                    <motion.img
                      key={cur.key}
                      src={cur.src}
                      alt={cur.caption}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: easeOut }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[oklch(9.5%_0.012_168_/_0.95)] via-[oklch(9.5%_0.012_168_/_0.5)] to-transparent p-6 pt-24">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">
                      {String(active + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')} · {STEPS[active].time} WIB
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.04em] text-[var(--color-text-primary)]">{STEPS[active].title}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-1.5" aria-hidden>
                {STEPS.map((_, i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= active ? 'bg-[var(--color-accent)] shadow-[0_0_8px_var(--glow-gold)]' : 'bg-[var(--color-border)]'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
