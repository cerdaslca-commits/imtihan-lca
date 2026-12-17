import { BookOpen, Quote, Target } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { Reel } from '@/components/site/Reel'
import { SEJARAH } from '@/data/sejarah'
import { Penyelenggara } from '@/components/site/Brand'

export default function Tentang() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const k = s?.konten
  const media = [...(SEJARAH.find((x) => x.tahun === '2022')?.media ?? []), ...(SEJARAH.find((x) => x.tahun === '2025')?.media ?? [])]
  return (
    <>
      <PageHeader eyebrow="Tentang Imtihan" title="Maksud, tujuan, dan latar belakang" lead={k?.arti} />
      <section className="mx-auto grid max-w-[1280px] gap-12 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="grid content-start gap-10 lg:col-span-7">
          <div>
            <SectionHead eyebrow="01 · Maksud" title="Untuk siapa Imtihan diadakan" />
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
              <GlowText text={k?.maksud ?? ''} />
            </p>
          </div>
          <div>
            <SectionHead eyebrow="02 · Latar belakang" title="Penanda akhir satu masa belajar" />
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
              <GlowText text={k?.latar ?? ''} />
            </p>
            <Link to="/sejarah" className="btn-ghost emerald mt-6">
              Lihat sejarah Imtihan
            </Link>
          </div>
          <div>
            <SectionHead eyebrow="03 · Tujuan" title="Yang ingin dicapai" />
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {(k?.tujuan ?? []).map((t) => (
                <li key={t} className="lumen-card flex gap-3 p-5">
                  <Target className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
                  <span className="text-[var(--color-text-secondary)]">
                    <GlowText text={t} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <aside className="grid content-start gap-6 lg:col-span-5">
          <Reel items={media} className="aspect-[4/3]" />
          <div className={`${panelCls} p-6`}>
            <Quote className="h-7 w-7 text-[var(--color-accent)]" />
            <p className="mt-3 text-[1.02rem] italic leading-relaxed text-[var(--color-text-primary)]">{k?.dasar}</p>
          </div>
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow">Tema</p>
            <p className="mt-2 font-display text-2xl font-bold uppercase leading-tight tracking-[0.05em] text-gold-glow">“{s?.acara.tema}”</p>
            <p className="mt-3 text-sm text-[var(--color-text-muted)]">Jargon peserta: “Sahabat LCA?” — “Generasi Al-Qur’an Milenial, Generasi Pilihan Handal!”</p>
          </div>
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Kontak
            </p>
            <p className="mt-2 text-[var(--color-text-primary)]">Ketua: Acep Ahmad Pauji, S.Pd.I</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informasi: {s?.acara.kontakNama} · {s?.acara.kontak2Nama}</p>
          </div>
        </aside>
      </section>
      <section className="border-t border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16 md:py-20">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="Penyelenggara" title="Departemen yang menyiapkan Imtihan" />
          <div className="mt-10">
            <Penyelenggara />
          </div>
        </div>
      </section>
    </>
  )
}
