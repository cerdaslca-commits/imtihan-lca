import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Award, BadgeCheck, Check, Clock, Copy, MessageCircle, Printer, Trophy, Video } from 'lucide-react'
import { ERROR_TYPES, TAHFIZ_POIN, type Rekap } from '@shared/scoring'
import { absUrl, fmt, initials, useConfig, useLiveQuery, waShare, type Lembar, type PublicSettings, type SantriPublic } from '@/lib/api'
import { Link } from '@/lib/router'
import { easeOut } from '@/lib/motion'
import { LiveDot, Notice, Spinner, StatusBadge, panelCls } from '@/components/site/ui'
import { rememberPeserta } from '@/pages/Daftar'
import { AbsenTombol } from '@/components/site/AbsenTombol'
import { jamWib, type AbsenStatus } from '@/lib/absen'

type Resp = {
  peserta: SantriPublic & { id: string; hp: string; wali: string; materi: string; videoLink: string; videoViaWa: boolean; verifikasi: boolean; createdAt: string; hadirAt?: string; hadirVia?: string }
  absenStatus?: AbsenStatus
  rekap: Rekap
  rank: number | null
  totalDinilai: number
  totalKategori: number
  perJuri: Lembar[]
  settings: PublicSettings
}

const TONE: Record<string, string> = { huruf: 'oklch(80% 0.15 162)', harakat: 'oklch(78% 0.11 215)', mad: 'oklch(84% 0.13 125)', tajwid: 'oklch(86% 0.14 88)', hafalan: 'oklch(74% 0.15 40)' }

export default function KartuPeserta({ token }: { token: string }) {
  const { data, error, loading, online, reload } = useLiveQuery<Resp>(`/api/kartu/${token}`)
  const { data: cfg } = useConfig()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (data) rememberPeserta({ token, nomor: data.peserta.nomor, nama: data.peserta.nama })
  }, [data, token])

  if (loading && !data) return <div className="mx-auto max-w-[1280px] px-5 pt-32 md:px-8"><Spinner label="Memuat kartu peserta…" /></div>
  if (error && !data)
    return (
      <div className="mx-auto max-w-[760px] px-5 pb-24 pt-36 md:px-8">
        <Notice tone="error" title="Kartu peserta tidak ditemukan">
          Link mungkin terpotong saat disalin. Cari ulang lewat <Link to="/daftar" className="text-[var(--color-accent)] underline">halaman pendaftaran</Link> dengan nomor peserta dan 4 angka akhir WhatsApp.
        </Notice>
      </div>
    )
  if (!data) return null
  const { peserta: p, rekap: r, settings: s } = data
  const kat = s.kategori.find((k) => k.kode === p.kategori)
  const jenis = kat?.jenis ?? 'tahsin'
  const types = jenis === 'tahfiz' ? [{ id: 'hafalan' as const, label: 'Hafalan' }, { id: 'tajwid' as const, label: 'Tajwid' }] : ERROR_TYPES
  const link = absUrl(`/kartu/${token}`)
  const maxErr = Math.max(1, ...types.map((t) => r.rataKesalahan[t.id]))
  const R = s.rules
  const rincian: [string, string, number][] =
    jenis === 'tahfiz'
      ? TAHFIZ_POIN.map((t, i) => [t.id, t.label.split('· ')[1], i === 0 ? R.tahfiz.p1Max : R.tahfiz.butir * R.tahfiz.poinButir])
      : [
          ['bacaan', 'Bacaan (amaliah)', R.tahsin.bacaanMax],
          ['kuis', 'Kuis tajwid (ilmiah)', R.tahsin.kuisSoal * R.tahsin.kuisPoin],
        ]

  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-24 pt-28 md:px-8 md:pt-32">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="eyebrow">Kartu peserta · {s.acara.nama}</p>
        <LiveDot online={online} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easeOut }} className={`${panelCls} relative overflow-hidden p-6 md:p-8 lg:col-span-5`}>
          <div aria-hidden className="geo-pattern absolute inset-0 opacity-70 [mask-image:linear-gradient(160deg,black,transparent_60%)]" />
          <div className="relative">
            <div className="flex items-center gap-3">
              {p.foto ? (
                <img src={p.foto} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-[var(--color-accent)]" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-primary-container)] font-display text-xl font-bold text-[var(--color-primary)]">{initials(p.nama)}</span>
              )}
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Nomor peserta</p>
                <p className="display text-[2.5rem] leading-none text-gold-glow">{p.nomor}</p>
              </div>
            </div>
            <h1 className="display mt-6 text-[clamp(2rem,5vw,2.75rem)] text-luminous">{p.nama}</h1>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-[0.95rem]">
              {[
                ['Kategori', kat?.nama ?? p.kategori],
                ['Majelis', p.majelis],
                ['Guru ngaji', p.guru],
                [p.sekolah ? 'Sekolah' : 'Kecamatan', p.sekolah || p.kecamatan],
                ...(p.materi ? [['Materi', p.materi]] : []),
                ['Kehadiran', p.hadir ? `Sudah hadir${p.hadirAt ? ` · ${jamWib(p.hadirAt)} WIB` : ''}` : 'Belum daftar ulang'],
                ['Berkas', p.verifikasi ? 'Terverifikasi panitia' : 'Menunggu verifikasi'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{k}</dt>
                  <dd className="mt-0.5 text-[var(--color-text-primary)]">{v || '—'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex items-center gap-2 text-sm">
              {p.verifikasi ? <BadgeCheck className="h-4 w-4 text-[var(--color-success)]" /> : <Clock className="h-4 w-4 text-[var(--color-warning)]" />}
              {p.videoLink ? (
                <a href={p.videoLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[var(--color-accent)] underline">
                  <Video className="h-4 w-4" /> Video bacaan Maryam 1–5
                </a>
              ) : (
                <span className="text-[var(--color-text-muted)]">Video dikirim lewat WhatsApp panitia</span>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2 print:hidden">
              <AbsenTombol tipe="peserta" token={token} hadir={p.hadir} hadirAt={p.hadirAt} status={data.absenStatus} onDone={reload} />
              <button
                type="button"
                className="btn-ghost !min-h-[44px] !px-4"
                onClick={async () => {
                  await navigator.clipboard?.writeText(link).catch(() => {})
                  setCopied(true)
                  toast.success('Link kartu tersalin')
                  setTimeout(() => setCopied(false), 2000)
                }}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Salin link
              </button>
              <a href={waShare(`Kartu peserta ${s.acara.nama} LCA\n${p.nama} (${p.nomor})\n${link}`)} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald !min-h-[44px] !px-4">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <button type="button" onClick={() => window.print()} className="btn-ghost emerald !min-h-[44px] !px-4">
                <Printer className="h-4 w-4" /> Cetak
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5, ease: easeOut }} className={`${panelCls} relative overflow-hidden p-6 md:p-8 lg:col-span-7`}>
          <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[oklch(86%_0.14_88_/_0.12)] blur-[90px]" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Nilai ujian</p>
              <div className="mt-2">
                <StatusBadge status={r.status} juri={r.jumlahJuri} butuh={r.butuhJuri} />
              </div>
            </div>
            {data.rank && (
              <div className="text-right">
                <p className="flex items-center justify-end gap-2 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                  <Trophy className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Peringkat {kat?.nama}
                </p>
                <p className="display text-[2.75rem] leading-none text-[var(--color-text-primary)]">
                  {data.rank}
                  <span className="text-xl text-[var(--color-text-muted)]"> / {data.totalDinilai}</span>
                </p>
              </div>
            )}
          </div>

          {r.jumlahJuri === 0 ? (
            <div className="relative mt-8 rounded-xl border border-dashed border-[var(--color-border)] p-8 text-center">
              <Award className="mx-auto h-10 w-10 text-[var(--color-text-muted)]" />
              <p className="mt-3 font-display text-xl font-semibold uppercase tracking-[0.08em]">Belum diuji</p>
              <p className="mx-auto mt-2 max-w-[44ch] text-[var(--color-text-muted)]">Nilai muncul otomatis di halaman ini begitu juri menyimpan penilaian. Tidak perlu memuat ulang.</p>
            </div>
          ) : (
            <>
              <div className="relative mt-6 flex flex-wrap items-end gap-x-8 gap-y-3">
                <motion.p key={r.nilaiAkhir} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="display text-[clamp(4.5rem,14vw,7.5rem)] leading-[0.85] text-gold-glow tabular-nums">
                  {fmt(r.nilaiAkhir)}
                </motion.p>
                <p className="pb-3 font-display text-xl text-[var(--color-text-muted)]">/ {fmt(r.max)} · {fmt(r.persen)}%</p>
                <div className="pb-2">
                  <p className="font-display text-2xl font-bold uppercase tracking-[0.08em] text-[var(--color-text-primary)]">{r.predikat}</p>
                  <p className="text-[var(--color-text-secondary)]">
                    {r.predikatArti} · {r.lulus ? <span className="text-[var(--color-success)]">Lulus</span> : <span className="text-[var(--color-warning)]">Belum lulus</span>}
                  </p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {s.metode === 'jumlah' ? `Jumlah nilai ${r.jumlahJuri} juri` : `Rata-rata ${r.jumlahJuri} juri`} · batas lulus {s.batasLulus}
                  </p>
                </div>
              </div>

              <ul className="relative mt-6 grid gap-2 sm:grid-cols-2">
                {rincian.map(([id, label, max]) => (
                  <li key={id} className="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-3 py-2">
                    <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
                    <span className="font-display text-lg font-bold tabular-nums">
                      {fmt(r.rincianRata[id] ?? 0)}
                      <span className="text-sm text-[var(--color-text-muted)]"> / {max}</span>
                    </span>
                  </li>
                ))}
                {r.tajwidGrade && (
                  <li className="flex items-center justify-between rounded-lg border border-[oklch(86%_0.14_88_/_0.45)] px-3 py-2">
                    <span className="text-sm text-[var(--color-text-secondary)]">Nilai tajwid</span>
                    <span className="font-display text-lg font-bold text-[var(--color-accent)]">{r.tajwidGrade}</span>
                  </li>
                )}
              </ul>
              <div className="relative mt-8">
                <p className="mb-3 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Rata-rata kesalahan per juri</p>
                <ul className="grid gap-3">
                  {types.map((t) => {
                    const v = r.rataKesalahan[t.id]
                    return (
                      <li key={t.id} className="grid grid-cols-[130px_1fr_48px] items-center gap-3 sm:grid-cols-[160px_1fr_56px]">
                        <span className="font-display text-sm font-semibold uppercase tracking-[0.1em]" style={{ color: TONE[t.id] }}>
                          {t.label}
                        </span>
                        <span className="h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: v / maxErr }} transition={{ duration: 0.7, ease: easeOut }} className="block h-full origin-left rounded-full" style={{ background: TONE[t.id], boxShadow: `0 0 12px ${TONE[t.id]}` }} />
                        </span>
                        <span className="text-right font-display text-lg font-bold tabular-nums">{fmt(v)}</span>
                      </li>
                    )
                  })}
                </ul>
                {Object.keys(r.tajwidDetail).length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Hukum tajwid yang perlu dilatih</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(r.tajwidDetail)
                        .sort((a, b) => b[1] - a[1])
                        .map(([k, v]) => (
                          <span key={k} className="rounded-md border border-[oklch(86%_0.14_88_/_0.45)] bg-[oklch(86%_0.14_88_/_0.08)] px-2.5 py-1 text-sm">
                            {k} <span className="font-semibold text-[var(--color-accent)]">×{v}</span>
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {data.perJuri.length > 0 && (
        <div className="mt-6">
          <p className="eyebrow mb-4" style={{ color: 'var(--color-primary)' }}>Rincian per juri</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.perJuri.map((j) => (
              <article key={j.juri + j.updatedAt} className="lumen-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold uppercase tracking-[0.08em]">{j.juri}</p>
                    {j.bidang && <p className="text-sm text-[var(--color-text-muted)]">{j.bidang}</p>}
                    {j.kode && <p className="text-sm text-[var(--color-text-muted)]">Kode soal {j.kode}</p>}
                  </div>
                  <p className="display text-[2.25rem] leading-none text-gold-glow">
                    {fmt(j.total)}
                    <span className="text-base text-[var(--color-text-muted)]">/{j.max}</span>
                  </p>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {types.map((t) => (
                    <li key={t.id} className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-sm">
                      <span style={{ color: TONE[t.id] }}>{t.label}</span> <span className="font-semibold">{j.counts?.[t.id] ?? 0}</span>
                    </li>
                  ))}
                  {Object.entries(j.rincian)
                    .filter(([k]) => k !== 'potongan' && k !== 'kuisBenar')
                    .map(([k, v]) => (
                      <li key={k} className="rounded-md bg-[var(--color-surface-2)] px-2.5 py-1 text-sm">
                        {k === 'bacaan' ? 'Bacaan' : k === 'kuis' ? 'Kuis' : k.toUpperCase()} <span className="font-semibold">{fmt(v)}</span>
                      </li>
                    ))}
                  {j.tajwidGrade && <li className="rounded-md bg-[oklch(86%_0.14_88_/_0.12)] px-2.5 py-1 text-sm">Tajwid <span className="font-semibold">{j.tajwidGrade}</span></li>}
                </ul>
                {j.catatan && <p className="mt-4 border-l-2 border-[var(--color-accent)] pl-3 text-[0.95rem] italic text-[var(--color-text-secondary)]">“{j.catatan}”</p>}
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border-soft)] pt-6 print:hidden">
        <p className="text-sm text-[var(--color-text-muted)]">
          {data.totalKategori} peserta terdaftar di kategori {kat?.nama}. {cfg?.settings.tampilkanPeringkat ? '' : 'Papan peringkat umum belum dibuka panitia.'}
        </p>
        <Link to="/hasil" className="btn-ghost emerald">
          Lihat papan nilai
        </Link>
      </div>
    </section>
  )
}
