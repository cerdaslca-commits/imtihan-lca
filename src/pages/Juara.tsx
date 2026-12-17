import { Crown, Medal, Trophy } from 'lucide-react'
import { fmt, useLiveQuery } from '@/lib/api'
import { Link } from '@/lib/router'
import { PageHeader, panelCls } from '@/components/site/ui'
import { SectionHead } from '@/components/site/Glow'
import { Avatar, Reel } from '@/components/site/Reel'
import { SEJARAH } from '@/data/sejarah'
import Hasil from '@/pages/Hasil'

type Resp = { diumumkan: boolean; kategori: { kode: string; nama: string; juara: { rank: number; nomor: string; nama: string; majelis: string; guru: string; foto: string; nilai: number; max: number; predikat: string }[] }[] }
const TONE = ['var(--color-accent)', 'oklch(85% 0.02 240)', 'oklch(72% 0.1 55)']

export default function Juara() {
  const { data } = useLiveQuery<Resp>('/api/juara')
  const k7 = SEJARAH.find((x) => x.tahun === '2025')!
  const k22 = SEJARAH.find((x) => x.tahun === '2022')!
  return (
    <>
      <PageHeader eyebrow="Hasil & juara" title="Para juara Imtihan" lead="Juara Imtihan tahun ini diumumkan panitia setelah seluruh nilai final. Di bawahnya, papan nilai langsung dan para juara tahun-tahun sebelumnya." />
      <section className="mx-auto max-w-[1280px] px-5 py-14 md:px-8">
        {data?.diumumkan ? (
          <>
            <SectionHead eyebrow="Imtihan tahun ini" title="Selamat kepada para juara" />
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {data.kategori.map((k) => (
                <div key={k.kode} className={`${panelCls} p-6`}>
                  <p className="eyebrow">{k.nama}</p>
                  <ol className="mt-4 grid gap-3">
                    {k.juara.map((j) => (
                      <li key={j.nomor}>
                        <Link to={`/santri/${j.nomor}`} className="flex items-center gap-3 rounded-xl border border-[var(--color-border-soft)] p-3 transition-colors hover:border-[var(--color-accent)]" style={{ boxShadow: j.rank === 1 ? '0 0 30px -14px var(--glow-gold)' : undefined }}>
                          {j.rank === 1 ? <Crown className="h-6 w-6" style={{ color: TONE[0] }} /> : <Medal className="h-6 w-6" style={{ color: TONE[j.rank - 1] }} />}
                          <Avatar src={j.foto} nama={j.nama} size={44} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold text-[var(--color-text-primary)]">{j.nama}</span>
                            <span className="block truncate text-xs text-[var(--color-text-muted)]">{j.guru ? `Guru ${j.guru}` : j.majelis}</span>
                          </span>
                          <span className="display text-[1.5rem] text-gold-glow">{fmt(j.nilai)}</span>
                        </Link>
                      </li>
                    ))}
                    {k.juara.length === 0 && <li className="text-sm text-[var(--color-text-muted)]">Belum ada nilai final.</li>}
                  </ol>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={`${panelCls} flex flex-wrap items-center gap-4 p-6`}>
            <Trophy className="h-8 w-8 text-[var(--color-accent)]" />
            <div>
              <p className="font-display text-xl font-bold uppercase tracking-[0.06em]">Juara tahun ini diumumkan di hari Imtihan</p>
              <p className="text-sm text-[var(--color-text-muted)]">Sementara itu, pantau peringkat sementara di papan nilai di bawah.</p>
            </div>
          </div>
        )}
      </section>
      <div className="border-t border-[var(--color-border-soft)]">
        <Hasil embedded />
      </div>
      <section className="border-t border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="Jejak juara" title="Juara Imtihan Ke-7 · 2025" align="split" />
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
              {k7.juara!.map((j) => (
                <div key={j.kategori} className="lumen-card p-5">
                  <p className="eyebrow !text-[0.72rem]">{j.kategori}</p>
                  <ol className="mt-3 grid gap-1.5 lg:grid-cols-3">
                    {j.nama.map((n, i) => (
                      <li key={n} className="flex items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border font-display text-sm font-bold" style={{ color: TONE[i], borderColor: TONE[i] }}>
                          {i + 1}
                        </span>
                        <span className="text-[var(--color-text-primary)]">{n}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <Reel className="aspect-[4/3] lg:col-span-5" items={[{ type: 'img', src: '/media/124851.webp', alt: 'Juara Tahsin Usia Sekolah 2025' }, { type: 'img', src: '/media/124442.webp', alt: 'Juara Tahsin Non Sekolah 2025' }, { type: 'img', src: '/media/125206.webp', alt: 'Juara Tahfizh Juz 30 2025' }]} />
          </div>
          <SectionHead eyebrow="Jejak juara" title="Imtihan Ke-4 · 2022" />
          <div className="mt-6">
            <Reel className="aspect-video max-h-[560px]" items={k22.media.filter((m) => /i|h|c|f/.test(m.src.slice(-6, -5)))} />
          </div>
        </div>
      </section>
    </>
  )
}
