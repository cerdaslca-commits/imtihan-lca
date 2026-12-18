import { useState } from 'react'
import { motion } from 'framer-motion'
import { ClipboardCheck, Download, Gavel, Medal, Send, UserPlus } from 'lucide-react'
import { DEFAULT_RULES, ERROR_TYPES, PREDIKAT, TAHFIZ_POIN } from '@shared/scoring'
import { fmt, useConfig } from '@/lib/api'
import { Link } from '@/lib/router'
import { cardReveal, staggerContainer } from '@/lib/motion'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { ScorePad, emptyPad } from '@/components/scoring/ScorePad'

const ALUR = [
  { icon: UserPlus, t: 'Daftar & verifikasi', d: 'Santri didaftarkan bersama guru ngajinya; panitia memeriksa video Maryam 1–5.' },
  { icon: ClipboardCheck, t: 'Registrasi ulang', d: 'Hadir 06.30, isi kehadiran di lokasi, menunggu dipanggil sesuai nomor urut.' },
  { icon: Gavel, t: 'Diuji juri', d: 'Peserta mengambil kode soal; juri mencatat kesalahan dan jawaban di HP.' },
  { icon: Send, t: 'Nilai otomatis', d: 'Disimpan juri, nilai langsung terhitung di kartu peserta dan papan nilai.' },
  { icon: Medal, t: 'Pengumuman', d: 'Juara 1–3 tiap kategori ditetapkan dari nilai akhir; semua peserta mendapat sertifikat.' },
]

export default function SistemPengujian() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const R = s?.rules ?? DEFAULT_RULES
  const [jenis, setJenis] = useState<'tahsin' | 'tahfiz'>('tahsin')
  const [pad, setPad] = useState(() => emptyPad('tahsin'))
  const T = R.tahsin
  const F = R.tahfiz

  return (
    <>
      <PageHeader eyebrow="Sistem ujian" title="Materi ujian dan penilaian otomatis" lead="Mengikuti format penilaian Imtihan LCA. Juri cukup menekan tombol; sistem menghitung nilai, menjumlahkan dari beberapa juri, dan menyusun peringkat.">
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#simulasi" className="btn-ghost">
            Coba simulasi
          </a>
          <Link to="/dewan-juri" className="btn-ghost emerald">
            Dewan juri
          </Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-16 md:px-8">
        <SectionHead eyebrow="01 · Alur ujian" title="Lima langkah, satu sistem" />
        <motion.ol variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="mt-10 grid gap-3 md:grid-cols-5">
          {ALUR.map(({ icon: Icon, t, d }, i) => (
            <motion.li key={t} variants={cardReveal} className="lumen-card p-5">
              <span className="font-display text-sm font-bold text-[var(--color-accent)]">0{i + 1}</span>
              <Icon className="mt-3 h-7 w-7 text-[var(--color-primary)]" />
              <p className="mt-3 font-display text-lg font-bold uppercase tracking-[0.06em]">
                <GlowText text={t} />
              </p>
              <p className="mt-1 text-sm leading-snug text-[var(--color-text-muted)]">{d}</p>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 md:px-8 lg:grid-cols-2">
          <article className={`${panelCls} p-6 md:p-8`}>
            <p className="eyebrow">Imtihan Tahsin · usia sekolah & non sekolah</p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.04em]">Bacaan + kuis ilmu tajwid</h2>
            <div className="mt-6 grid gap-5">
              <div>
                <p className="font-display text-lg font-bold uppercase tracking-[0.06em] text-[var(--color-accent)]">A · Soal amaliah — nilai {T.bacaanMin}–{T.bacaanMax}</p>
                <p className="mt-1 text-[var(--color-text-secondary)]">Peserta membacakan ayat sesuai kode soal (contoh: QS. Hud 41–42). Mulai dari {T.bacaanMax}, setiap kesalahan memotong nilai, paling rendah {T.bacaanMin}:</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {ERROR_TYPES.map((t) => (
                    <li key={t.id} className="rounded-lg border border-[var(--color-border)] px-3 py-2">
                      <span className="flex justify-between font-semibold text-[var(--color-text-primary)]">
                        {t.label} <span className="text-[var(--color-accent)]">−{fmt(R.bobot[t.id])}</span>
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)]">{t.desc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-display text-lg font-bold uppercase tracking-[0.06em] text-[var(--color-accent)]">B · Soal ilmiah — {T.kuisSoal} × {T.kuisPoin} poin</p>
                <p className="mt-1 text-[var(--color-text-secondary)]">Lima pertanyaan: huruf mad, makhraj, sifat huruf (hams, isti’la), hukum bacaan pada lafadz, serta nama dan arti tanda waqaf. Benar {T.kuisPoin} poin per soal.</p>
              </div>
              <p className="rounded-lg bg-[oklch(86%_0.14_88_/_0.08)] p-3 text-sm text-[var(--color-text-primary)]">Nilai satu juri = bacaan + kuis (maks. {T.bacaanMax + T.kuisSoal * T.kuisPoin}). Dinilai juri Tajwid dan juri Makhroj & Lagam.</p>
            </div>
            <a href="/dokumen/format-penilaian-tahsin.xlsx" download className="btn-ghost emerald mt-6">
              <Download className="h-4 w-4" /> Format penilaian Tahsin
            </a>
          </article>
          <article className={`${panelCls} p-6 md:p-8`}>
            <p className="eyebrow">Imtihan Tahfizh · Juz 30</p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.04em]">Empat poin hafalan</h2>
            <ul className="mt-6 grid gap-3">
              {TAHFIZ_POIN.map((p, i) => (
                <li key={p.id} className="flex gap-4 rounded-lg border border-[var(--color-border)] p-3">
                  <span className="display text-[1.8rem] leading-none text-[var(--color-accent)]">{i + 1}</span>
                  <span>
                    <span className="block font-semibold text-[var(--color-text-primary)]">{p.label.split('· ')[1]}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">{i === 0 ? `Nilai ${F.p1Min}–${F.p1Max}, berkurang bila hafalan tidak lancar.` : `${F.butir} soal × ${F.poinButir} poin. ${p.desc.split('. ')[1] ?? ''}`}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-[oklch(86%_0.14_88_/_0.08)] p-3 text-sm text-[var(--color-text-primary)]">Total maks. {F.p1Max + 3 * F.butir * F.poinButir}. Nilai tajwid A/B/C (plus/minus) dicatat terpisah dan menjadi penentu bila nilai sama. Setiap peserta diberi 30 detik untuk berpikir.</p>
            <a href="/dokumen/format-penilaian-tahfizh.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost emerald mt-6">
              <Download className="h-4 w-4" /> Format penilaian Tahfizh
            </a>
          </article>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHead eyebrow="02 · Nilai akhir" title="Dari beberapa juri menjadi satu" />
          <div className={`${panelCls} mt-8 grid gap-4 p-6`}>
            <p className="text-[var(--color-text-secondary)]">
              Nilai akhir peserta = <b className="text-[var(--color-text-primary)]">{s?.metode === 'jumlah' ? 'jumlah' : 'rata-rata'}</b> nilai dari semua juri yang menguji. Nilai berstatus <b className="text-[var(--color-text-primary)]">final</b> setelah dinilai minimal {s?.jumlahJuri ?? 2} juri.
            </p>
            <p className="text-[var(--color-text-secondary)]">Bila nilai sama: nilai tajwid lebih tinggi, lalu potongan kesalahan lebih sedikit, didahulukan.</p>
            <p className="text-[var(--color-text-secondary)]">Soal ujian hanya bisa dibuka juri lewat link pribadinya, tidak tampil untuk umum.</p>
          </div>
        </div>
        <div className="lg:col-span-6">
          <SectionHead eyebrow="03 · Predikat" title="Arti persentase nilai" />
          <ul className={`${panelCls} mt-8 overflow-hidden`}>
            {PREDIKAT.map((p, i) => (
              <li key={p.label} className="flex items-center justify-between gap-4 border-b border-[var(--color-border-soft)] px-5 py-3.5 last:border-0">
                <span>
                  <span className="block font-display text-lg font-bold uppercase tracking-[0.08em]">{p.label}</span>
                  <span className="text-sm text-[var(--color-text-muted)]">{p.arti}</span>
                </span>
                <span className="font-display text-xl font-bold text-[var(--color-accent)]">{i === 0 ? `≥ ${p.min}%` : i === PREDIKAT.length - 1 ? `< ${PREDIKAT[i - 1].min}%` : `${p.min}–<${PREDIKAT[i - 1].min}%`}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="simulasi" className="scroll-mt-24 border-t border-[var(--color-border-soft)] py-16">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="04 · Simulasi" title="Rasakan cara juri menilai" lead="Tampilan yang sama dengan ruang juri di HP. Coba tekan tombol dan lihat nilainya berubah. Simulasi ini tidak tersimpan." align="split" />
          <div className="mt-8 flex flex-wrap gap-2">
            {(
              [
                ['tahsin', 'Tahsin'],
                ['tahfiz', 'Tahfizh'],
              ] as const
            ).map(([v, l]) => (
              <button key={v} type="button" data-active={jenis === v} onClick={() => (setJenis(v), setPad(emptyPad(v, R)))} className="chip">
                {l}
              </button>
            ))}
          </div>
          <div className="mt-6">
            <ScorePad jenis={jenis} state={pad} onChange={setPad} rules={R} />
          </div>
        </div>
      </section>
    </>
  )
}
