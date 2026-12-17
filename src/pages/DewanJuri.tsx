import { motion } from 'framer-motion'
import { Gavel } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { cardReveal, staggerContainer } from '@/lib/motion'
import { Notice, PageHeader } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { Avatar } from '@/components/site/Reel'

export default function DewanJuri() {
  const { data: cfg } = useConfig()
  const kat = cfg?.settings.kategori ?? []
  const juri = cfg?.juri ?? []
  const groups = [
    { judul: 'Dewan juri Tahsin', kode: kat.filter((k) => k.jenis === 'tahsin').map((k) => k.kode), ket: 'Menilai bacaan (makhraj, tajwid, lagam) dan kuis ilmu tajwid.' },
    { judul: 'Dewan juri Tahfizh', kode: kat.filter((k) => k.jenis === 'tahfiz').map((k) => k.kode), ket: 'Menilai kelancaran hafalan Juz 30 dan tajwidnya.' },
  ]
  return (
    <>
      <PageHeader eyebrow={`Dewan juri · ${cfg?.settings.acara.nama ?? ''}`} title="Mereka yang menyimak setiap huruf" lead="Setiap juri menilai lewat ruang juri pribadi di web ini. Nilai mereka langsung terhitung dan terlihat oleh peserta.">
        <Link to="/sistem-pengujian" className="btn-ghost emerald mt-6">
          <Gavel className="h-4 w-4" /> Cara juri menilai
        </Link>
      </PageHeader>
      <section className="mx-auto grid max-w-[1280px] gap-16 px-5 py-16 md:px-8">
        {juri.length === 0 && <Notice title="Dewan juri belum diumumkan">Panitia akan menampilkan profil juri di sini.</Notice>}
        {groups.map((g) => {
          const list = juri.filter((j) => j.kategori.some((k) => g.kode.includes(k)))
          if (!list.length) return null
          return (
            <div key={g.judul}>
              <SectionHead eyebrow={g.kode.map((k) => kat.find((x) => x.kode === k)?.nama).join(' · ')} title={g.judul} lead={g.ket} align="split" />
              <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((j) => (
                  <motion.article key={j.id} variants={cardReveal} className="lumen-card group overflow-hidden">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(80%_80%_at_50%_30%,oklch(24%_0.05_160),var(--color-bg-deep))]">
                      {j.foto ? (
                        <img src={j.foto} alt={`Foto ${j.nama}`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <Avatar nama={j.nama} size={120} />
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[oklch(9%_0.012_168_/_0.9)] to-transparent p-4 pt-12">
                        <span className="rounded-full bg-[oklch(86%_0.14_88_/_0.18)] px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">{j.bidang || 'Juri'}</span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl font-bold uppercase tracking-[0.05em] text-[var(--color-text-primary)]">
                        <GlowText text={j.nama} />
                      </h3>
                      <p className="mt-1 text-sm text-[var(--color-text-muted)]">{j.kategori.map((k) => kat.find((x) => x.kode === k)?.nama ?? k).join(' · ')}</p>
                      {j.bio && <p className="mt-3 text-[0.95rem] leading-relaxed text-[var(--color-text-secondary)]">{j.bio}</p>}
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>
          )
        })}
      </section>
    </>
  )
}
