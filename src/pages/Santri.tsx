import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, UserPlus } from 'lucide-react'
import { fmt, useConfig, useLiveQuery, type SantriPublic } from '@/lib/api'
import { Link } from '@/lib/router'
import { cardReveal } from '@/lib/motion'
import { LiveDot, Notice, PageHeader, Spinner, StatusBadge, inputCls } from '@/components/site/ui'
import { Avatar } from '@/components/site/Reel'

type Row = SantriPublic & { status: 'belum' | 'proses' | 'final'; nilai: number | null; persen: number | null; predikat: string | null }
type Resp = { tampil: boolean; santri: Row[] }

export default function Santri() {
  const { data, loading, online } = useLiveQuery<Resp>('/api/santri')
  const { data: cfg } = useConfig()
  const kat = cfg?.settings.kategori ?? []
  const [q, setQ] = useState('')
  const [k, setK] = useState('semua')
  const [g, setG] = useState('semua')
  const gurus = useMemo(() => [...new Set((data?.santri ?? []).map((s) => s.guru).filter(Boolean))].sort(), [data])
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data?.santri ?? []).filter((x) => (k === 'semua' || x.kategori === k) && (g === 'semua' || x.guru === g) && (!s || [x.nama, x.nomor, x.majelis, x.guru, x.kecamatan].some((v) => v?.toLowerCase().includes(s))))
  }, [data, q, k, g])

  return (
    <>
      <PageHeader eyebrow={`Profil santri · ${cfg?.settings.acara.nama ?? ''}`} title="Santri peserta Imtihan" lead="Kenali para peserta beserta guru ngaji dan majelis yang merujuk mereka. Nilai muncul otomatis setelah dinilai juri.">
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <LiveDot online={online} />
          <Link to="/daftar" className="btn-ghost !min-h-[42px] !px-5 !py-2">
            <UserPlus className="h-4 w-4" /> Daftarkan santri
          </Link>
        </div>
      </PageHeader>
      <section className="mx-auto max-w-[1280px] px-5 py-12 md:px-8">
        {loading && !data ? (
          <Spinner />
        ) : !data?.tampil ? (
          <Notice title="Profil santri belum dibuka">Panitia akan menampilkan daftar peserta setelah pendaftaran diverifikasi.</Notice>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative min-w-[220px] flex-1">
                <span className="sr-only">Cari santri</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, nomor, majelis, guru" className={`${inputCls} pl-11`} />
              </label>
              <select value={k} onChange={(e) => setK(e.target.value)} className={`${inputCls} w-auto`} aria-label="Kategori">
                <option value="semua">Semua kategori</option>
                {kat.map((x) => (
                  <option key={x.kode} value={x.kode}>
                    {x.nama}
                  </option>
                ))}
              </select>
              <select value={g} onChange={(e) => setG(e.target.value)} className={`${inputCls} w-auto max-w-[240px]`} aria-label="Guru ngaji">
                <option value="semua">Semua guru ngaji</option>
                {gurus.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-4 text-sm text-[var(--color-text-muted)]">
              {list.length} dari {data.santri.length} santri
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => (
                <motion.div key={s.nomor} variants={cardReveal} initial="hidden" whileInView="show" viewport={{ once: true }}>
                  <Link to={`/santri/${s.nomor}`} className="lumen-card flex items-center gap-4 p-4">
                    <Avatar src={s.foto} nama={s.nama} size={58} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                        {s.nomor} · {kat.find((x) => x.kode === s.kategori)?.nama}
                      </span>
                      <span className="block truncate text-[1.05rem] text-[var(--color-text-primary)]">{s.nama}</span>
                      <span className="block truncate text-xs text-[var(--color-text-muted)]">{s.guru ? `Guru: ${s.guru}` : 'Peserta umum'}{s.majelis ? ` · ${s.majelis}` : ''}</span>
                    </span>
                    <span className="text-right">
                      {s.nilai != null ? <span className="display block text-[1.6rem] leading-none text-gold-glow">{fmt(s.nilai)}</span> : null}
                      <StatusBadge status={s.status} />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
            {list.length === 0 && <p className="py-12 text-center text-[var(--color-text-muted)]">{data.santri.length ? 'Tidak ada santri yang cocok.' : 'Belum ada pendaftar. Jadilah yang pertama!'}</p>}
          </>
        )}
      </section>
    </>
  )
}
