import { ArrowLeft, BookOpen, Check, Gavel, GraduationCap, MapPin, Trophy, User } from 'lucide-react'
import { fmt, useConfig, useLiveQuery, type Rekap, type SantriPublic } from '@/lib/api'
import { Link } from '@/lib/router'
import { LiveDot, Notice, Spinner, StatusBadge, panelCls } from '@/components/site/ui'
import { Avatar } from '@/components/site/Reel'

type Resp = { santri: SantriPublic; rekap: Partial<Rekap> & { status: 'belum' | 'proses' | 'final'; jumlahJuri: number; butuhJuri: number }; rank: number | null; totalDinilai: number; juri?: { nama: string; sudah: boolean }[]; temanSeguru: { nomor: string; nama: string; kategori: string }[] }

export default function SantriProfil({ nomor }: { nomor: string }) {
  const { data, error, loading, online } = useLiveQuery<Resp>(`/api/santri/${nomor}`)
  const { data: cfg } = useConfig()
  if (loading && !data) return <div className="mx-auto max-w-[1280px] px-5 pt-32"><Spinner /></div>
  if (!data) return <div className="mx-auto max-w-[760px] px-5 pt-36"><Notice tone="error" title="Profil tidak ditemukan">{error?.message}</Notice></div>
  const s = data.santri
  const r = data.rekap
  const kat = cfg?.settings.kategori.find((k) => k.kode === s.kategori)
  return (
    <section className="mx-auto max-w-[1100px] px-5 pb-24 pt-28 md:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/santri" className="inline-flex min-h-[40px] items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]">
          <ArrowLeft className="h-4 w-4" /> Semua santri
        </Link>
        <LiveDot online={online} />
      </div>
      <div className="grid gap-6 md:grid-cols-12">
        <div className={`${panelCls} relative overflow-hidden p-6 md:col-span-5`}>
          <div aria-hidden className="geo-pattern absolute inset-0 opacity-70 [mask-image:linear-gradient(160deg,black,transparent_65%)]" />
          <div className="relative flex flex-col items-center text-center">
            <Avatar src={s.foto} nama={s.nama} size={140} />
            <p className="mt-4 font-display text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">{s.nomor}</p>
            <h1 className="display mt-1 text-[clamp(2rem,5vw,2.6rem)] text-luminous">{s.nama}</h1>
            <p className="text-[var(--color-text-secondary)]">{kat?.nama}</p>
          </div>
          <dl className="relative mt-6 grid gap-3 text-[0.95rem]">
            {[
              [BookOpen, 'Guru ngaji', s.guru || 'Peserta umum'],
              [User, 'Majelis', s.majelis],
              [GraduationCap, 'Sekolah', s.sekolah],
              [MapPin, 'Kecamatan', s.kecamatan],
            ]
              .filter(([, , v]) => v)
              .map(([Icon, l, v]) => {
                const I = Icon as typeof User
                return (
                  <div key={l as string} className="flex items-center gap-3 border-b border-[var(--color-border-soft)] pb-2">
                    <I className="h-4 w-4 text-[var(--color-accent)]" />
                    <dt className="w-28 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{l as string}</dt>
                    <dd className="text-[var(--color-text-primary)]">{v as string}</dd>
                  </div>
                )
              })}
          </dl>
        </div>
        <div className="grid content-start gap-6 md:col-span-7">
          <div className={`${panelCls} p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Nilai Imtihan</p>
                <div className="mt-2">
                  <StatusBadge status={r.status} juri={r.jumlahJuri} butuh={r.butuhJuri} />
                </div>
              </div>
              {data.rank && (
                <p className="text-right">
                  <span className="flex items-center justify-end gap-1.5 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                    <Trophy className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Peringkat
                  </span>
                  <span className="display text-[2.4rem] leading-none">
                    {data.rank}
                    <span className="text-lg text-[var(--color-text-muted)]"> / {data.totalDinilai}</span>
                  </span>
                </p>
              )}
            </div>
            {r.nilaiAkhir != null && r.jumlahJuri > 0 ? (
              <div className="mt-5 flex flex-wrap items-end gap-6">
                <p className="display text-[clamp(4rem,12vw,6rem)] leading-[0.85] text-gold-glow">{fmt(r.nilaiAkhir)}</p>
                <div className="pb-2">
                  <p className="font-display text-xl font-bold uppercase tracking-[0.08em]">{r.predikat}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    dari {r.max} · {fmt(r.persen ?? 0)}%{r.tajwidGrade ? ` · Tajwid ${r.tajwidGrade}` : ''}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-5 text-[var(--color-text-muted)]">{r.jumlahJuri ? 'Nilai akan tampil setelah papan nilai dibuka panitia.' : 'Belum diuji. Nilai muncul otomatis setelah juri menyimpan penilaian.'}</p>
            )}
          </div>
          {(data.juri?.length ?? 0) > 0 && (
            <div className={`${panelCls} p-6`}>
              <p className="eyebrow flex items-center gap-2">
                <Gavel className="h-3.5 w-3.5" /> Dewan juri
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {data.juri!.map((j, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-soft)] px-4 py-2.5">
                    <span className="font-medium text-[var(--color-text-primary)]">{j.nama}</span>
                    {j.sudah ? (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-[var(--color-success)]">
                        <Check className="h-3.5 w-3.5" /> Sudah menilai
                      </span>
                    ) : (
                      <span className="whitespace-nowrap text-xs text-[var(--color-text-muted)]">Belum menilai</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.temanSeguru.length > 0 && (
            <div className={`${panelCls} p-6`}>
              <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>
                Santri lain dari guru {s.guru}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.temanSeguru.map((t) => (
                  <Link key={t.nomor} to={`/santri/${t.nomor}`} className="chip !normal-case !tracking-normal !text-[0.9rem]">
                    {t.nama}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
