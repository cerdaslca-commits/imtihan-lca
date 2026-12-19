import { ArrowRight, Award, CheckCircle2, Gift, MessageCircle, ShieldCheck, Video } from 'lucide-react'
import { SosialIcon, SosialLinks } from '@/components/site/Brand'
import { sosialOf } from '@/data/sosial'
import { useConfig, waLink, fmtHp } from '@/lib/api'
import { Link } from '@/lib/router'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'

const SYARAT_BRAND = ['youtube', 'instagram', 'tiktok']

export default function Kepesertaan() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const sos = s?.sosial
  const links = [sos?.youtube ?? sosialOf('youtube')?.url, sos?.instagram ?? sosialOf('instagram')?.url, sos?.tiktok ?? sosialOf('tiktok')?.url, undefined]
  return (
    <>
      <PageHeader eyebrow={`Kepesertaan · ${s?.acara.nama ?? ''}`} title="Siapa yang bisa ikut, dan bagaimana caranya" lead="Peserta adalah santri Program GENCAR dari tingkat pemula hingga tahsin dan tahfidz, dirujuk oleh guru ngajinya. Khusus Tahfidz Juz 30 terbuka untuk umum.">
        <Link to="/daftar" className="btn-ghost mt-6">
          Daftar sekarang <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-16 md:px-8">
        <SectionHead eyebrow="01 · Kategori peserta" title="Pilih kategori yang sesuai" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(s?.kategori ?? []).map((k) => (
            <article key={k.kode} className="lumen-card p-6">
              <div className="flex items-center justify-between">
                <span className="display text-[2rem] leading-none text-gold-glow">{k.kode}</span>
                {k.umum ? <span className="rounded-full bg-[oklch(86%_0.14_88_/_0.15)] px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">Terbuka untuk umum</span> : <span className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs text-[var(--color-text-muted)]">Santri binaan LCA</span>}
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-[0.05em]">
                <GlowText text={k.nama} />
              </h3>
              <p className="mt-2 text-[var(--color-text-muted)]">{k.deskripsi}</p>
              <p className="mt-4 text-sm text-[var(--color-text-secondary)]">{k.jenis === 'tahfiz' ? 'Materi: hafalan Juz 30 (membaca surat, melanjutkan ayat, menebak & menyebut surat).' : 'Materi: membaca ayat sesuai kode soal + 5 pertanyaan ilmu tajwid, makhraj, sifat huruf, dan tanda waqaf.'}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHead eyebrow="02 · Syarat pendaftaran" title="Empat langkah sebelum mendaftar" />
            <ol className="mt-8 grid gap-3">
              {(s?.syarat ?? []).map((t, i) => {
                const brand = sosialOf(SYARAT_BRAND[i] ?? '')
                const Icon = i === 3 ? Video : CheckCircle2
                const href = links[i]
                return (
                  <li key={t} className="lumen-card flex items-center gap-4 p-4">
                    {brand ? (
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: brand.bg, color: brand.ink ?? '#fff' }}>
                        <SosialIcon s={brand} className="h-5 w-5" />
                      </span>
                    ) : (
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[oklch(86%_0.14_88_/_0.12)] text-[var(--color-accent)]">
                        <Icon className="h-5 w-5" />
                      </span>
                    )}
                    <span className="flex-1 text-[var(--color-text-primary)]">
                      <span className="mr-2 font-display font-bold text-[var(--color-accent)]">{i + 1}.</span>
                      <GlowText text={t} />
                    </span>
                    {href && (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald !min-h-[40px] !px-4 !py-1.5 !text-xs">
                        Buka
                      </a>
                    )}
                  </li>
                )
              })}
            </ol>
            <p className="mt-4 text-sm text-[var(--color-text-muted)]">Video bacaan Surat Maryam ayat 1–5 bisa dikirim sebagai link (YouTube, Google Drive, Instagram, TikTok) saat mendaftar, atau langsung lewat WhatsApp panitia.</p>
            <div className="mt-6">
              <p className="eyebrow mb-3" style={{ color: 'var(--color-primary)' }}>
                Media sosial resmi LCA
              </p>
              <SosialLinks />
            </div>
          </div>
          <div className="grid content-start gap-4 lg:col-span-5">
            <div className={`${panelCls} p-6`}>
              <p className="eyebrow flex items-center gap-2">
                <Gift className="h-4 w-4" /> Benefit peserta
              </p>
              <ul className="mt-4 grid gap-2">
                {(s?.benefit ?? []).map((b) => (
                  <li key={b} className="flex gap-3 text-[var(--color-text-primary)]">
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className={`${panelCls} p-6`}>
              <p className="eyebrow flex items-center gap-2" style={{ color: 'var(--color-primary)' }}>
                <ShieldCheck className="h-4 w-4" /> Rujukan guru ngaji
              </p>
              <p className="mt-3 text-[var(--color-text-secondary)]">Setiap santri binaan didaftarkan bersama nama guru ngaji dan majelisnya, sesuai data di aplikasi LCA Online. Panitia memverifikasi rujukan ini sebelum hari Imtihan. Peserta umum Tahfidz cukup memilih “Peserta umum”.</p>
            </div>
            <img src="/media/pamflet-imtihan-8.webp" alt="Pamflet Imtihan Ke-8" className="w-full rounded-[16px] border border-[var(--color-border-soft)]" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead eyebrow="03 · Tata tertib peserta" title="Agar Imtihan berjalan tertib" />
          <ol className="mt-8 grid gap-3">
            {(s?.tataTertib ?? []).map((t, i) => (
              <li key={t} className="flex gap-4 border-b border-[var(--color-border-soft)] pb-3">
                <span className="display text-[1.5rem] leading-none text-[var(--color-accent)]">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[var(--color-text-secondary)]">
                  <GlowText text={t} />
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid content-start gap-4 lg:col-span-5">
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow">04 · Alur peserta</p>
            <ol className="mt-4 grid gap-4">
              {['Penuhi 4 syarat dan siapkan video Surat Maryam 1–5.', 'Isi formulir pendaftaran; nomor peserta dan link kartu langsung terbit.', 'Panitia memverifikasi rujukan guru ngaji dan video.', 'Hadir pukul 06.30 di Kancab LCA 3 Cimahi (Lantai 3) untuk registrasi ulang.', 'Diuji dewan juri; nilai muncul otomatis di kartu peserta.'].map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[oklch(86%_0.14_88_/_0.6)] font-display text-sm font-bold text-[var(--color-accent)]">{i + 1}</span>
                  <span className="text-[var(--color-text-secondary)]">{t}</span>
                </li>
              ))}
            </ol>
            <Link to="/daftar" className="btn-ghost mt-6 w-full justify-center">
              Isi formulir pendaftaran
            </Link>
          </div>
          {s && (
            <a href={waLink(s.acara.kontakHp, `Assalamu'alaikum ${s.acara.kontakNama}, saya ingin bertanya tentang pendaftaran ${s.acara.nama}.`)} target="_blank" rel="noopener noreferrer" className="lumen-card flex items-center gap-4 p-5">
              <MessageCircle className="h-7 w-7 text-[var(--color-success)]" />
              <span>
                <span className="block font-display font-bold uppercase tracking-[0.08em]">Tanya pendaftaran</span>
                <span className="text-sm text-[var(--color-text-muted)]">
                  {s.acara.kontakNama} · {fmtHp(s.acara.kontakHp)}
                </span>
              </span>
            </a>
          )}
        </div>
      </section>
    </>
  )
}
