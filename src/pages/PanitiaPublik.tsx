import { motion } from 'framer-motion'
import { KeyRound, UserRound } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { cardReveal, staggerContainer } from '@/lib/motion'
import { PageHeader, Notice, panelCls } from '@/components/site/ui'
import { GlowText } from '@/components/site/Glow'
import { Penyelenggara } from '@/components/site/Brand'

export default function PanitiaPublik() {
  const { data: cfg } = useConfig()
  const list = cfg?.panitia ?? []
  const pimpinan = list.filter((p) => /ketua|sekretaris|bendahara|penanggung|pembina/i.test(p.jabatan))
  const lain = list.filter((p) => !pimpinan.includes(p))
  const seksi = lain.reduce<Record<string, typeof lain>>((m, p) => {
    const k = p.seksi || 'Anggota'
    ;(m[k] ||= []).push(p)
    return m
  }, {})

  return (
    <>
      <PageHeader eyebrow={`Panitia · ${cfg?.settings.acara.nama ?? 'Imtihan'}`} title="Panitia Imtihan" lead="Mereka yang menyiapkan pendaftaran, ruang ujian, dewan juri, hingga penyerahan sertifikat.">
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/panitia" className="btn-ghost">
            <KeyRound className="h-4 w-4" /> Dasbor panitia
          </Link>
        </div>
      </PageHeader>
      <section className="mx-auto max-w-[1280px] px-5 pt-14 md:px-8">
        <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] p-6 md:p-10">
          <Penyelenggara />
        </div>
      </section>
      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-8">
        {list.length === 0 ? (
          <Notice title="Susunan panitia belum diumumkan">Panitia dapat mengisinya dari dasbor panitia, tab Susunan panitia.</Notice>
        ) : (
          <>
            {pimpinan.length > 0 && (
              <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {pimpinan.map((p) => (
                  <motion.article key={p.id} variants={cardReveal} className="lumen-card p-6">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[oklch(86%_0.14_88_/_0.12)] text-[var(--color-accent)] shadow-[0_0_20px_-6px_var(--glow-gold)]">
                      <UserRound className="h-6 w-6" />
                    </span>
                    <p className="eyebrow mt-5">{p.jabatan}</p>
                    <p className="mt-1 font-display text-xl font-bold uppercase tracking-[0.05em]">
                      <GlowText text={p.nama} />
                    </p>
                    {p.seksi && <p className="text-sm text-[var(--color-text-muted)]">{p.seksi}</p>}
                  </motion.article>
                ))}
              </motion.div>
            )}
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(seksi).map(([k, ps]) => (
                <div key={k} className={`${panelCls} p-5`}>
                  <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>
                    {k}
                  </p>
                  <ul className="mt-3 grid gap-2">
                    {ps.map((p) => (
                      <li key={p.id} className="flex items-baseline justify-between gap-3 border-b border-[var(--color-border-soft)] pb-2 last:border-0">
                        <span className="text-[var(--color-text-primary)]">
                          <GlowText text={p.nama} />
                        </span>
                        <span className="text-sm text-[var(--color-text-muted)]">{p.jabatan}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}
