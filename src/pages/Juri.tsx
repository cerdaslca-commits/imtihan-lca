import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, BookOpenText, CheckCircle2, ChevronRight, Gavel, Loader2, Lock, Save, Search, Trash2 } from 'lucide-react'
import { nilaiLembar, type NilaiLembar, type Sheet } from '@shared/scoring'
import { api, fmt, useLiveQuery, type JuriPublic, type PublicSettings, type SantriPublic } from '@/lib/api'
import { Link } from '@/lib/router'
import { easeOut } from '@/lib/motion'
import { LiveDot, Notice, Spinner, StatusBadge, inputCls, panelCls } from '@/components/site/ui'
import { ScorePad, emptyPad, type PadState } from '@/components/scoring/ScorePad'
import { SoalViewer } from '@/components/scoring/SoalViewer'
import { Avatar } from '@/components/site/Reel'
import { AbsenTombol } from '@/components/site/AbsenTombol'
import type { AbsenStatus } from '@/lib/absen'

type Mine = Sheet & { kode?: string; materi?: string; catatan?: string; hasil: NilaiLembar; updatedAt: string }
type Row = SantriPublic & { id: string; materi: string; milikSaya: Mine | null; jumlahJuri: number; nilaiAkhir: number; max: number; status: 'belum' | 'proses' | 'final' }
type Resp = { juri: JuriPublic; absen?: { hadir: boolean; hadirAt: string; status: AbsenStatus }; peserta: Row[]; settings: PublicSettings; soal: { tahsin: boolean; tahfiz: boolean } }
type Draft = { pad: PadState; kode: string; materi: string; catatan: string }

const draftKey = (t: string, id: string) => `imtihan:draft2:${t}:${id}`
const KODE = 'ABCDEFGHIJKLMNOPQRSTUVWXY'.split('')

function Panel({ token, row, data, onSaved, onBack }: { token: string; row: Row; data: Resp; onSaved: (id: string) => void; onBack: () => void }) {
  const settings = data.settings
  const kat = settings.kategori.find((k) => k.kode === row.kategori)
  const jenis = (kat?.jenis ?? 'tahsin') as 'tahsin' | 'tahfiz'
  const init = (): Draft => {
    try {
      const d = localStorage.getItem(draftKey(token, row.id))
      if (d) return JSON.parse(d)
    } catch {
      /* abaikan */
    }
    const m = row.milikSaya
    if (m) return { pad: { ...emptyPad(jenis, settings.rules), ...m, log: [] }, kode: m.kode || '', materi: m.materi || row.materi || '', catatan: m.catatan || '' }
    return { pad: emptyPad(jenis, settings.rules), kode: '', materi: row.materi || '', catatan: '' }
  }
  const [st, setSt] = useState<Draft>(init)
  const [saving, setSaving] = useState(false)
  const [lihatSoal, setLihatSoal] = useState(false)
  const [kodes, setKodes] = useState<string[]>([])
  const dirty = useRef(false)
  const locked = settings.kunciPenilaian
  const adaSoal = jenis === 'tahfiz' ? data.soal.tahfiz : data.soal.tahsin

  useEffect(() => {
    if (dirty.current) localStorage.setItem(draftKey(token, row.id), JSON.stringify(st))
  }, [st, token, row.id])
  const update = (p: Partial<Draft>) => {
    dirty.current = true
    setSt((s) => ({ ...s, ...p }))
  }
  const hasil = nilaiLembar(jenis, st.pad, settings.rules)

  const save = async () => {
    setSaving(true)
    try {
      await api(`/api/juri/${token}/nilai`, { method: 'POST', body: JSON.stringify({ pesertaId: row.id, ...st.pad, kode: st.kode, materi: st.materi, catatan: st.catatan }) })
      localStorage.removeItem(draftKey(token, row.id))
      dirty.current = false
      toast.success(`Nilai ${row.nama} tersimpan`, { description: `Nilai Anda: ${fmt(hasil.total)} / ${hasil.max}` })
      onSaved(row.id)
    } catch (e) {
      toast.error('Nilai belum tersimpan', { description: (e as Error).message, action: { label: 'Ulangi', onClick: save } })
    } finally {
      setSaving(false)
    }
  }
  const hapus = async () => {
    if (!window.confirm(`Hapus nilai Anda untuk ${row.nama}?`)) return
    try {
      await api(`/api/juri/${token}/nilai/${row.id}`, { method: 'DELETE' })
      localStorage.removeItem(draftKey(token, row.id))
      setSt({ pad: emptyPad(jenis, settings.rules), kode: '', materi: row.materi || '', catatan: '' })
      toast.success('Nilai dihapus')
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <motion.div key={row.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: easeOut }} className="grid gap-5">
      <div className={`${panelCls} p-5`}>
        <button type="button" onClick={onBack} className="mb-3 inline-flex min-h-[40px] items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] lg:hidden">
          <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
        </button>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={row.foto} nama={row.nama} size={64} />
            <div>
              <p className="display text-[1.8rem] leading-none text-gold-glow">{row.nomor}</p>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.05em] text-[var(--color-text-primary)]">{row.nama}</h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                {kat?.nama} · {row.guru ? `Guru ${row.guru}` : 'Peserta umum'}
                {row.majelis ? ` · ${row.majelis}` : ''}
              </p>
            </div>
          </div>
          <div className="text-right">
            <StatusBadge status={row.status} juri={row.jumlahJuri} butuh={settings.jumlahJuri} />
            {row.jumlahJuri > 0 && (
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                Nilai akumulatif: <span className="font-display text-lg font-bold text-[var(--color-accent)]">{fmt(row.nilaiAkhir)}</span>
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[200px_1fr]">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]">Kode soal</span>
            <select value={st.kode} onChange={(e) => update({ kode: e.target.value })} disabled={locked} className={inputCls}>
              <option value="">Pilih kode</option>
              {(kodes.length ? kodes : KODE).map((k) => (
                <option key={k} value={k}>
                  Kode {k}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]">{jenis === 'tahfiz' ? 'Surat yang dibacakan' : 'Ayat yang dibacakan'}</span>
            <input value={st.materi} onChange={(e) => update({ materi: e.target.value })} disabled={locked} className={inputCls} placeholder={jenis === 'tahfiz' ? 'Contoh: Q.S. Al-A’la' : 'Contoh: QS. 11: 41–42'} />
          </label>
        </div>
        {adaSoal && (
          <div className="mt-4">
            <button type="button" onClick={() => setLihatSoal((v) => !v)} className="btn-ghost emerald !min-h-[42px] !px-4 !py-2 !text-xs">
              <BookOpenText className="h-4 w-4" /> {lihatSoal ? 'Tutup lembar soal' : 'Lihat lembar soal'}
            </button>
            {lihatSoal && (
              <div className="mt-3">
                <SoalViewer url={`/api/juri/${token}/soal/${jenis}`} kode={st.kode} onKodes={setKodes} />
              </div>
            )}
          </div>
        )}
      </div>

      {locked && (
        <Notice tone="warn" title="Penilaian dikunci panitia">
          Nilai tidak bisa diubah lagi.
        </Notice>
      )}

      <ScorePad jenis={jenis} state={st.pad} onChange={(pad) => update({ pad })} rules={settings.rules} disabled={locked || saving} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]">Catatan untuk peserta (opsional)</span>
        <textarea value={st.catatan} onChange={(e) => update({ catatan: e.target.value })} disabled={locked} rows={3} className={`${inputCls} h-auto py-3`} placeholder="Contoh: Perbanyak latihan ghunnah dan mad wajib." />
      </label>

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-3 rounded-[16px] border border-[var(--color-border)] bg-[oklch(11%_0.014_168_/_0.92)] p-3 backdrop-blur-md">
        <span className="flex min-w-[96px] flex-col items-center rounded-xl border border-[oklch(86%_0.14_88_/_0.4)] px-3 py-1">
          <span className="text-[0.65rem] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Nilai</span>
          <span className="display text-[1.75rem] leading-none text-gold-glow tabular-nums">
            {fmt(hasil.total)}
            <span className="text-xs text-[var(--color-text-muted)]">/{hasil.max}</span>
          </span>
        </span>
        <button type="button" onClick={save} disabled={locked || saving} className="btn-ghost flex-1 justify-center !min-h-[54px] text-base sm:flex-none sm:!px-10">
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} {saving ? 'Menyimpan…' : row.milikSaya ? 'Perbarui nilai' : 'Simpan nilai'}
        </button>
        {row.milikSaya && (
          <button type="button" onClick={hapus} disabled={locked} className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-[oklch(68%_0.18_25_/_0.5)] px-5 text-sm text-[var(--color-error)] hover:bg-[oklch(68%_0.18_25_/_0.1)] disabled:opacity-40">
            <Trash2 className="h-4 w-4" /> Hapus
          </button>
        )}
      </div>
    </motion.div>
  )
}

export default function Juri({ token }: { token: string }) {
  const { data, error, loading, online, reload } = useLiveQuery<Resp>(`/api/juri/${token}`)
  const [sel, setSel] = useState<string | null>(null)
  const [filter, setFilter] = useState<'belum' | 'sudah' | 'semua'>('belum')
  const [q, setQ] = useState('')
  const [kat, setKat] = useState('semua')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (data?.peserta ?? []).filter((p) => (kat === 'semua' || p.kategori === kat) && (filter === 'semua' || (filter === 'belum' ? !p.milikSaya : !!p.milikSaya)) && (!s || [p.nama, p.nomor, p.majelis, p.guru].some((v) => v?.toLowerCase().includes(s))))
  }, [data, filter, q, kat])

  if (loading && !data) return <div className="mx-auto max-w-[1280px] px-5 pt-32"><Spinner label="Membuka ruang juri…" /></div>
  if (error && !data)
    return (
      <div className="mx-auto max-w-[760px] px-5 pb-24 pt-36">
        <Notice tone="error" title="Link juri tidak berlaku">
          {error.message}
        </Notice>
      </div>
    )
  if (!data) return null
  const row = data.peserta.find((p) => p.id === sel) ?? null
  const done = data.peserta.filter((p) => p.milikSaya).length
  const next = (id: string) => {
    reload()
    const order = data.peserta.filter((p) => !p.milikSaya && p.id !== id && (kat === 'semua' || p.kategori === kat))
    setSel(order[0]?.id ?? null)
    if (!order[0]) toast.success('Semua peserta di daftar ini sudah Anda nilai')
  }

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-20 pt-24 md:px-8 md:pt-28">
      <div className={`${panelCls} mb-5 flex flex-wrap items-center justify-between gap-4 p-4 md:p-5`}>
        <div className="flex items-center gap-4">
          <Avatar src={data.juri.foto} nama={data.juri.nama} size={52} />
          <div>
            <p className="eyebrow">Ruang juri · {data.settings.acara.nama}</p>
            <h1 className="font-display text-2xl font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{data.juri.nama}</h1>
            <p className="text-sm text-[var(--color-text-muted)]">
              {data.juri.bidang ? `${data.juri.bidang} · ` : ''}
              {data.juri.kategori.map((k) => data.settings.kategori.find((x) => x.kode === k)?.nama ?? k).join(' · ')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display text-sm uppercase tracking-[0.14em] text-[var(--color-text-secondary)]">
            Dinilai <span className="text-lg font-bold text-[var(--color-accent)]">{done}</span> / {data.peserta.length}
          </span>
          {data.settings.kunciPenilaian && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[oklch(80%_0.15_80_/_0.5)] px-3 py-1 text-xs text-[var(--color-warning)]">
              <Lock className="h-3.5 w-3.5" /> Dikunci
            </span>
          )}
          {data.absen && <AbsenTombol tipe="juri" token={token} hadir={data.absen.hadir} hadirAt={data.absen.hadirAt} status={data.absen.status} onDone={reload} />}
          <LiveDot online={online} />
          <Link to="/juara" className="btn-ghost emerald !min-h-[40px] !px-4 !py-1.5 !text-xs">
            Papan nilai
          </Link>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <aside className={`lg:col-span-4 ${row ? 'hidden lg:block' : ''}`}>
          <div className={`${panelCls} p-4 lg:sticky lg:top-24`}>
            <label className="relative block">
              <span className="sr-only">Cari peserta</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, nomor, guru" className={`${inputCls} pl-11`} />
            </label>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                [
                  ['belum', 'Belum saya nilai'],
                  ['sudah', 'Sudah'],
                  ['semua', 'Semua'],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" data-active={filter === v} onClick={() => setFilter(v)} className="chip !min-h-[38px] !px-3 !text-[0.75rem]">
                  {l}
                </button>
              ))}
            </div>
            {data.juri.kategori.length > 1 && (
              <select value={kat} onChange={(e) => setKat(e.target.value)} className={`${inputCls} mt-3 h-11`} aria-label="Kategori">
                <option value="semua">Semua kategori</option>
                {data.juri.kategori.map((k) => (
                  <option key={k} value={k}>
                    {data.settings.kategori.find((x) => x.kode === k)?.nama ?? k}
                  </option>
                ))}
              </select>
            )}
            <ul className="mt-4 grid max-h-[62vh] gap-1.5 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {list.map((p) => (
                  <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <button type="button" onClick={() => setSel(p.id)} aria-current={sel === p.id} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[border-color,background] ${sel === p.id ? 'border-[var(--color-accent)] bg-[oklch(86%_0.14_88_/_0.08)]' : 'border-transparent hover:border-[var(--color-border)] hover:bg-[oklch(20.5%_0.024_165_/_0.5)]'}`}>
                      <span className="w-14 shrink-0 font-display text-sm font-bold tracking-[0.06em] text-[var(--color-accent)]">{p.nomor}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[var(--color-text-primary)]">{p.nama}</span>
                        <span className="block truncate text-xs text-[var(--color-text-muted)]">
                          {p.guru || 'Umum'} · {p.jumlahJuri} juri{p.jumlahJuri ? ` · ${fmt(p.nilaiAkhir)}` : ''}
                        </span>
                      </span>
                      {p.milikSaya ? (
                        <span className="flex items-center gap-1 font-display text-base font-bold text-[var(--color-success)]">
                          <CheckCircle2 className="h-4 w-4" />
                          {fmt(p.milikSaya.hasil.total)}
                        </span>
                      ) : (
                        <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)]" />
                      )}
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
              {list.length === 0 && <li className="p-6 text-center text-sm text-[var(--color-text-muted)]">{data.peserta.length === 0 ? 'Belum ada peserta di kategori Anda.' : 'Tidak ada peserta pada saringan ini.'}</li>}
            </ul>
          </div>
        </aside>
        <div className={`lg:col-span-8 ${row ? '' : 'hidden lg:block'}`}>
          {row ? (
            <Panel key={row.id} token={token} row={row} data={data} onSaved={next} onBack={() => setSel(null)} />
          ) : (
            <div className={`${panelCls} grid min-h-[420px] place-items-center p-10 text-center`}>
              <div>
                <Gavel className="mx-auto h-12 w-12 text-[var(--color-accent)] drop-shadow-[0_0_14px_var(--glow-gold)]" />
                <p className="mt-4 font-display text-2xl font-bold uppercase tracking-[0.06em]">Pilih peserta</p>
                <p className="mx-auto mt-2 max-w-[44ch] text-[var(--color-text-muted)]">Pilih kode soal, tekan tombol untuk setiap kesalahan dan jawaban, lalu simpan. Nilai terhitung otomatis dan langsung terlihat di kartu peserta.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
