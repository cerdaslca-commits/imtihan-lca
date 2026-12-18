import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gavel, Medal, Search, Trophy } from 'lucide-react'
import { fmt, useLiveQuery } from '@/lib/api'
import { LiveDot, Notice, PageHeader, Spinner, StatusBadge, inputCls, panelCls } from '@/components/site/ui'

type Row = { rank: number; nomor: string; nama: string; majelis: string; guru: string; foto: string; nilai: number; max: number; persen: number; predikat: string; tajwid: string | null; lulus: boolean; status: 'belum' | 'proses' | 'final'; juri: number; butuh: number; juriNama?: string[] }
type Resp = { tampil: boolean; kategori: { kode: string; nama: string; jenis: string; terdaftar: number; baris: Row[] }[] }

const RANK_TONE = ['var(--color-accent)', 'oklch(85% 0.02 240)', 'oklch(72% 0.1 55)']

export default function Hasil({ embedded = false }: { embedded?: boolean }) {
  const { data, loading, online } = useLiveQuery<Resp>('/api/hasil')
  const [tab, setTab] = useState(0)
  const [q, setQ] = useState('')
  const k = data?.kategori[tab]
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (k?.baris ?? []).filter((r) => !s || r.nama.toLowerCase().includes(s) || r.nomor.toLowerCase().includes(s) || r.majelis.toLowerCase().includes(s))
  }, [k, q])

  return (
    <>
      {embedded ? (
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-4 px-5 pt-14 md:px-8">
          <div>
            <p className="eyebrow">Papan nilai langsung</p>
            <h2 className="display mt-3 text-[clamp(2rem,4vw,3rem)] text-luminous">Peringkat sementara</h2>
          </div>
          <LiveDot online={online} />
        </div>
      ) : (
        <PageHeader eyebrow="Hasil nilai · diperbarui otomatis" title="Papan nilai Imtihan" lead="Nilai masuk dari ruang juri dan langsung terhitung di sini. Peringkat disusun per kategori, dari nilai akhir tertinggi.">
          <div className="mt-5">
            <LiveDot online={online} />
          </div>
        </PageHeader>
      )}
      <section className="mx-auto max-w-[1280px] px-5 py-12 md:px-8">
        {loading && !data ? (
          <Spinner />
        ) : !data?.tampil ? (
          <Notice tone="info" title="Papan nilai belum dibuka">
            Panitia belum menampilkan peringkat untuk umum. Peserta tetap bisa melihat nilainya sendiri lewat link kartu peserta.
          </Notice>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div role="tablist" aria-label="Kategori" className="flex flex-wrap gap-2">
                {data.kategori.map((c, i) => (
                  <button key={c.kode} role="tab" aria-selected={tab === i} data-active={tab === i} onClick={() => setTab(i)} className="chip inline-flex items-center gap-2">
                    {c.nama} <span className="text-xs opacity-70">{c.baris.length}/{c.terdaftar}</span>
                  </button>
                ))}
              </div>
              <label className="relative w-full sm:w-72">
                <span className="sr-only">Cari peserta</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, nomor, majelis" className={`${inputCls} pl-11`} />
              </label>
            </div>

            {k && k.baris.length >= 1 && !q && (
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {k.baris.slice(0, 3).map((r, i) => (
                  <motion.div key={r.nomor} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`${panelCls} relative overflow-hidden p-5 ${i === 0 ? 'md:order-2 md:-translate-y-3' : i === 1 ? 'md:order-1' : 'md:order-3'}`} style={{ borderColor: `color-mix(in oklch, ${RANK_TONE[r.rank - 1] ?? 'var(--color-border)'} 55%, transparent)`, boxShadow: `0 0 50px -24px ${RANK_TONE[r.rank - 1] ?? 'transparent'}` }}>
                    <div className="flex items-center justify-between">
                      {r.rank === 1 ? <Trophy className="h-7 w-7" style={{ color: RANK_TONE[0] }} /> : <Medal className="h-7 w-7" style={{ color: RANK_TONE[r.rank - 1] }} />}
                      <span className="display text-[2rem] leading-none" style={{ color: RANK_TONE[r.rank - 1] }}>
                        #{r.rank}
                      </span>
                    </div>
                    <p className="mt-4 font-display text-xl font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{r.nama}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {r.nomor} · {r.guru ? `Guru ${r.guru}` : r.majelis || 'Peserta umum'}
                    </p>
                    <div className="mt-4 flex items-end justify-between">
                      <span className="display text-[3rem] leading-none text-gold-glow">
                        {fmt(r.nilai)}
                        <span className="text-base text-[var(--color-text-muted)]"> / {r.max}</span>
                      </span>
                      <span className="text-right text-sm text-[var(--color-text-secondary)]">
                        {r.predikat}
                        <br />
                        <StatusBadge status={r.status} juri={r.juri} butuh={r.butuh} />
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <div className={`${panelCls} mt-8 overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left">
                  <thead>
                    <tr className="border-b border-[var(--color-border-soft)] text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                      <th className="px-4 py-3 font-medium">#</th>
                      <th className="px-4 py-3 font-medium">Peserta</th>
                      <th className="px-4 py-3 font-medium">Guru / majelis</th>
                      <th className="px-4 py-3 font-medium">Juri</th>
                      <th className="px-4 py-3 text-right font-medium">Nilai</th>
                      <th className="px-4 py-3 font-medium">Predikat</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {rows.map((r) => (
                        <motion.tr key={r.nomor} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[var(--color-border-soft)] last:border-0 hover:bg-[oklch(20.5%_0.024_165_/_0.5)]">
                          <td className="px-4 py-3 font-display text-lg font-bold" style={{ color: RANK_TONE[r.rank - 1] ?? 'var(--color-text-secondary)' }}>
                            {r.rank}
                          </td>
                          <td className="px-4 py-3">
                            <span className="block text-[var(--color-text-primary)]">{r.nama}</span>
                            <span className="text-xs text-[var(--color-text-muted)]">{r.nomor}</span>
                          </td>
                          <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                            {r.guru || '—'}
                            <span className="block text-xs text-[var(--color-text-muted)]">{r.majelis}</span>
                          </td>
                          <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">
                            {r.juriNama?.length ? (
                              <ul className="grid gap-0.5">
                                {r.juriNama.map((n, i) => (
                                  <li key={i} className="flex items-center gap-1.5">
                                    <Gavel className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                                    {n}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-display text-xl font-bold tabular-nums text-[var(--color-accent)]">
                            {fmt(r.nilai)}
                            <span className="block text-xs font-normal text-[var(--color-text-muted)]">{fmt(r.persen)}%</span>
                          </td>
                          <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                            {r.predikat}
                            {r.tajwid && <span className="block text-xs text-[var(--color-text-muted)]">Tajwid {r.tajwid}</span>}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={r.status} juri={r.juri} butuh={r.butuh} />
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {rows.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">{q ? 'Tidak ada peserta yang cocok.' : 'Belum ada peserta yang dinilai di kategori ini.'}</p>}
            </div>
          </>
        )}
      </section>
    </>
  )
}
