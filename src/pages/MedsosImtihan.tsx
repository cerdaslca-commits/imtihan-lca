import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Hash } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { cardReveal, staggerContainer } from '@/lib/motion'
import { YtCard, YtModal } from '@/components/site/YouTube'
import { PageHeader, panelCls } from '@/components/site/ui'
import { SectionHead } from '@/components/site/Glow'
import { SosialIcon } from '@/components/site/Brand'
import { sosialOf } from '@/data/sosial'
import { CARI_IMTIHAN, TAGAR_IMTIHAN, YT_IMTIHAN, embedOf, platformOf, type YtImtihan } from '@/data/medsosImtihan'

const AKUN: { key: string; handle: string; isi: string }[] = [
  { key: 'youtube', handle: '@cerdaslca', isi: `${YT_IMTIHAN.length} video Imtihan, dari Imtihan Ke-2 (2020) hingga Ke-8 (2026).` },
  { key: 'tiktok', handle: '@lembagacerdasalquran23', isi: 'Ikuti untuk kabar dan cuplikan Imtihan dalam video pendek.' },
  { key: 'instagram', handle: '@lembagacerdasalquran', isi: 'Ikuti untuk pamflet pendaftaran, foto, dan reels Haflah Imtihan.' },
  { key: 'facebook', handle: 'Lembaga Cerdas Al-Qur’an', isi: 'Ikuti untuk kabar kegiatan LCA, termasuk Imtihan, bagi keluarga santri.' },
]

export default function MedsosImtihan() {
  const { data: cfg } = useConfig()
  const posts = cfg?.settings.medsosPosts ?? []
  const [play, setPlay] = useState<YtImtihan | null>(null)
  const [tahun, setTahun] = useState('semua')
  const tahunList = useMemo(() => [...new Set(YT_IMTIHAN.map((v) => v.tahun))].sort().reverse(), [])
  const list = YT_IMTIHAN.filter((v) => tahun === 'semua' || v.tahun === tahun).sort((a, b) => b.tahun.localeCompare(a.tahun) || b.tanggal.localeCompare(a.tanggal))

  return (
    <>
      <PageHeader eyebrow="Imtihan di media sosial" title="Jejak Imtihan di medsos LCA" lead="Kumpulan postingan Imtihan di akun resmi Lembaga Cerdas Al-Qur’an. Tonton, sukai, dan bagikan agar semangat santri menular." />

      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-8">
        <SectionHead eyebrow="Akun resmi yang memuat Imtihan" title="Ikuti dan temukan" />
        <motion.ul variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AKUN.map((a) => {
            const s = sosialOf(a.key)!
            const cari = CARI_IMTIHAN[a.key]
            return (
              <motion.li key={a.key} variants={cardReveal} className="lumen-card flex flex-col p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: s.bg, color: s.ink ?? '#fff' }}>
                    <SosialIcon s={s} className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold uppercase tracking-[0.06em]">{s.label}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">{a.handle}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 text-sm text-[var(--color-text-secondary)]">{a.isi}</p>
                {s.followers && <p className="mt-2 text-xs text-[var(--color-text-muted)]">{s.followers} pengikut</p>}
                <a href={cari.url} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald mt-4 !min-h-[42px] justify-center !px-4 !py-2 !text-xs">
                  {cari.label} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </motion.li>
            )
          })}
        </motion.ul>
        <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Hash className="h-4 w-4 text-[var(--color-accent)]" /> Tagar Imtihan LCA:
          {TAGAR_IMTIHAN.map((t) => (
            <span key={t} className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-[var(--color-text-secondary)]">
              #{t}
            </span>
          ))}
        </p>
      </section>

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-14">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="YouTube · @cerdaslca" title="Video Imtihan dari tahun ke tahun" lead="Ketuk untuk memutar langsung di halaman ini." align="split" />
          <div className="mt-8 flex flex-wrap gap-2">
            {['semua', ...tahunList].map((t) => (
              <button key={t} type="button" data-active={tahun === t} onClick={() => setTahun(t)} className="chip">
                {t === 'semua' ? 'Semua' : t}
              </button>
            ))}
          </div>
          <motion.div key={tahun} variants={staggerContainer} initial="hidden" animate="show" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((v) => (
              <YtCard key={v.id} v={v} onPlay={() => setPlay(v)} />
            ))}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-8">
        <SectionHead eyebrow="Instagram · TikTok · Facebook" title="Postingan pilihan" lead="Dipilih panitia dari akun resmi LCA." align="split" />
        {posts.length === 0 ? (
          <div className={`${panelCls} mt-8 p-6 text-[var(--color-text-secondary)]`}>Postingan Instagram, TikTok, dan Facebook akan ditampilkan di sini. Sementara itu, kunjungi akun-akun di atas.</div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => {
              const e = embedOf(p.url)
              const s = sosialOf(platformOf(p.url))
              return (
                <article key={p.url} className={`${panelCls} overflow-hidden`}>
                  <div className="flex items-center gap-2 border-b border-[var(--color-border-soft)] px-4 py-3">
                    {s && (
                      <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: s.bg, color: s.ink ?? '#fff' }}>
                        <SosialIcon s={s} className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <p className="min-w-0 flex-1 truncate text-sm font-medium">{p.judul || s?.label || 'Postingan'}</p>
                    {p.tahun && <span className="text-xs text-[var(--color-accent)]">{p.tahun}</span>}
                  </div>
                  {e ? (
                    <iframe src={e.src} title={p.judul || 'Postingan Imtihan'} loading="lazy" className={`w-full bg-white ${e.tall ? 'h-[620px]' : 'aspect-video'}`} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                  ) : null}
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 px-4 py-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]">
                    Buka postingan asli <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <AnimatePresence>{play && <YtModal v={play} onClose={() => setPlay(null)} />}</AnimatePresence>
    </>
  )
}
