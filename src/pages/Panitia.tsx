import { Fragment, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { toast } from 'sonner'
import { BadgeCheck, Camera, Check, Copy, Crosshair, Download, Eye, FileUp, Gavel, KeyRound, Link2, Loader2, LogOut, MessageCircle, Pencil, Plus, RefreshCw, Save, Search, Trash2, Upload, UserCheck, Users, Video } from 'lucide-react'
import { ERROR_TYPES, type NilaiLembar, type Rekap } from '@shared/scoring'
import { api, absUrl, compressImage, fmt, initials, useLiveQuery, waLink, type JadwalItem, type Kategori, type PublicSettings } from '@/lib/api'
import { LiveDot, Notice, Spinner, StatusBadge, inputCls, panelCls } from '@/components/site/ui'

type Peserta = { id: string; nomor: string; token: string; nama: string; jk: string; kategori: string; sekolah: string; majelis: string; guruId: string; guruNama: string; kecamatan: string; hp: string; materi: string; videoLink: string; videoViaWa: boolean; verifikasi: boolean; foto: string; hadir: boolean; createdAt: string; rekap: Rekap; tglLahir?: string; wali?: string; alamat?: string; izinPublikasi?: boolean; juriNama?: string[] }
type Juri = { id: string; token: string; nama: string; hp: string; bidang: string; bio: string; foto: string; tampil: boolean; kategori: string[]; aktif: boolean; dinilai: number; lastSeen?: string }
type Anggota = { id: string; nama: string; jabatan: string; seksi: string; hp: string; tampil: boolean }
type Guru = { id: string; nama: string; kantor: string; majelis: string; santri: number }
type Nilai = { id: string; pesertaId: string; juriId: string; juri: string; kode?: string; updatedAt: string; counts: Record<string, number>; hasil: NilaiLembar }
type Dok = { file: string; nama: string; type: string; size: number; judul: string; updatedAt: string }
type SantriLcaRow = { id: string; nama: string; guruId: string; guruNama: string; sumber: string; terdaftar: boolean }
type Data = { settings: PublicSettings; peserta: Peserta[]; juri: Juri[]; panitia: Anggota[]; guru: Guru[]; santriLca: SantriLcaRow[]; nilai: Nilai[]; dokumen: Record<string, Dok>; version: number }

const KEY = 'imtihan:panitia'
const TABS = ['Ringkasan', 'Absensi', 'Peserta', 'Juri', 'Penilaian', 'Guru ngaji', 'Santri LCA', 'Dokumen', 'Susunan panitia', 'Pengaturan'] as const

function useKey() {
  const [key, setKey] = useState<string>(() => {
    const m = window.location.hash.match(/k=([^&]+)/)
    if (m) {
      const k = decodeURIComponent(m[1])
      localStorage.setItem(KEY, k)
      window.history.replaceState(null, '', window.location.pathname)
      return k
    }
    return localStorage.getItem(KEY) || ''
  })
  return [key, (k: string) => (k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY), setKey(k))] as const
}

function copy(text: string, msg = 'Tersalin') {
  navigator.clipboard?.writeText(text).then(
    () => toast.success(msg),
    () => toast.error('Gagal menyalin'),
  )
}

const Btn = ({ children, onClick, tone = 'base', disabled, type = 'button', title }: { children: ReactNode; onClick?: () => void; tone?: 'base' | 'gold' | 'danger'; disabled?: boolean; type?: 'button' | 'submit'; title?: string }) => (
  <button
    type={type}
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      tone === 'gold'
        ? 'border-[var(--color-accent)] bg-[oklch(86%_0.14_88_/_0.12)] text-[var(--color-text-primary)] hover:bg-[oklch(86%_0.14_88_/_0.22)]'
        : tone === 'danger'
          ? 'border-[oklch(68%_0.18_25_/_0.5)] text-[var(--color-error)] hover:bg-[oklch(68%_0.18_25_/_0.1)]'
          : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[oklch(80%_0.15_162_/_0.6)] hover:text-[var(--color-text-primary)]'
    }`}
  >
    {children}
  </button>
)

function Login({ onKey }: { onKey: (k: string) => void }) {
  const [k, setK] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api('/api/admin/masuk', { method: 'POST', key: k.trim() })
      onKey(k.trim())
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mx-auto max-w-[520px] px-5 pb-24 pt-36">
      <form onSubmit={submit} className={`${panelCls} p-7`}>
        <KeyRound className="h-10 w-10 text-[var(--color-accent)] drop-shadow-[0_0_14px_var(--glow-gold)]" />
        <h1 className="display mt-4 text-[2.25rem] text-luminous">Dasbor panitia</h1>
        <p className="mt-2 text-[var(--color-text-muted)]">Masukkan kunci panitia, atau buka link panitia yang dibagikan ketua panitia.</p>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]">Kunci panitia</span>
          <input value={k} onChange={(e) => setK(e.target.value)} className={inputCls} type="password" autoComplete="current-password" required aria-invalid={!!err} />
        </label>
        {err && <p className="mt-2 text-sm text-[var(--color-error)]">{err}</p>}
        <button type="submit" disabled={busy || !k} className="btn-ghost mt-6 w-full justify-center">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Masuk
        </button>
      </form>
    </div>
  )
}

function Ringkasan({ d }: { d: Data }) {
  const kat = d.settings.kategori
  const dinilai = d.peserta.filter((p) => p.rekap.jumlahJuri > 0).length
  const final = d.peserta.filter((p) => p.rekap.status === 'final').length
  const hadir = d.peserta.filter((p) => p.hadir).length
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ['Pendaftar', d.peserta.length],
          ['Terverifikasi', d.peserta.filter((p) => p.verifikasi).length],
          ['Hadir', hadir],
          ['Sudah dinilai', dinilai],
          ['Nilai final', final],
        ].map(([l, v]) => (
          <div key={l} className={`${panelCls} p-5`}>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{l}</p>
            <p className="display mt-1 text-[2.75rem] leading-none text-gold-glow">{v}</p>
          </div>
        ))}
      </div>
      <div className={`${panelCls} p-5`}>
        <p className="eyebrow mb-4">Kemajuan per kategori</p>
        <ul className="grid gap-4">
          {kat.map((k) => {
            const ps = d.peserta.filter((p) => p.kategori === k.kode)
            const f = ps.filter((p) => p.rekap.status === 'final').length
            const pr = ps.filter((p) => p.rekap.status === 'proses').length
            const t = Math.max(ps.length, 1)
            return (
              <li key={k.kode}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-display font-semibold uppercase tracking-[0.1em]">{k.nama}</span>
                  <span className="text-[var(--color-text-muted)]">
                    {f} final · {pr} proses · {ps.length} peserta
                  </span>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                  <span style={{ width: `${(f / t) * 100}%` }} className="bg-[var(--color-success)] transition-all duration-500" />
                  <span style={{ width: `${(pr / t) * 100}%` }} className="bg-[var(--color-warning)] transition-all duration-500" />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <div className={`${panelCls} p-5`}>
        <p className="eyebrow mb-3">Link yang dibagikan</p>
        <div className="grid gap-2 text-sm">
          {[
            ['Pendaftaran peserta (untuk grup WhatsApp)', absUrl('/daftar')],
            ['Papan nilai umum', absUrl('/hasil')],
            ['Sistem pengujian', absUrl('/sistem-pengujian')],
            ['Donasi & hadiah', absUrl('/donasi')],
            ['Profil santri', absUrl('/santri')],
          ].map(([l, u]) => (
            <div key={u} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-border-soft)] px-3 py-2">
              <span className="text-[var(--color-text-secondary)]">{l}</span>
              <span className="flex items-center gap-2">
                <code className="text-[var(--color-text-primary)]">{u}</code>
                <Btn onClick={() => copy(u)} title="Salin">
                  <Copy className="h-4 w-4" />
                </Btn>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PesertaTab({ d, k, kat }: { d: Data; k: string; kat: Kategori[] }) {
  const [q, setQ] = useState('')
  const [f, setF] = useState('semua')
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ nama: '', jk: 'L', kategori: kat[0]?.kode ?? '', majelis: '', guruNama: '', sekolah: '', kecamatan: '', hp: '' })
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return d.peserta
      .filter((p) => (f === 'semua' || p.kategori === f) && (!s || [p.nama, p.nomor, p.majelis, p.guruNama, p.hp].some((x) => x.toLowerCase().includes(s))))
      .sort((a, b) => a.nomor.localeCompare(b.nomor))
  }, [d.peserta, q, f])
  const put = (id: string, body: object) => api(`/api/admin/peserta/${id}`, { method: 'PUT', key: k, body: JSON.stringify(body) }).catch((e) => toast.error(e.message))
  const add = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const p = await api<Peserta>('/api/admin/peserta', { method: 'POST', key: k, body: JSON.stringify(form) })
      toast.success(`Ditambahkan: ${p.nomor} ${p.nama}`)
      setForm({ ...form, nama: '', hp: '', sekolah: '' })
    } catch (x) {
      toast.error((x as Error).message)
    }
  }
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Cari</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, nomor, majelis, guru, HP" className={`${inputCls} h-11 pl-11`} />
        </label>
        <select value={f} onChange={(e) => setF(e.target.value)} className={`${inputCls} h-11 w-auto`} aria-label="Saring kategori">
          <option value="semua">Semua kategori</option>
          {kat.map((x) => (
            <option key={x.kode} value={x.kode}>
              {x.nama}
            </option>
          ))}
        </select>
        <Btn tone="gold" onClick={() => setAdding((a) => !a)}>
          <Plus className="h-4 w-4" /> Tambah manual
        </Btn>
        <a href={`/api/admin/ekspor.csv?key=${encodeURIComponent(k)}`} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
          <Download className="h-4 w-4" /> Ekspor CSV
        </a>
      </div>
      {adding && (
        <form onSubmit={add} className={`${panelCls} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
          {(
            [
              ['nama', 'Nama lengkap'],
              ['majelis', 'Majelis'],
              ['guruNama', 'Guru ngaji'],
              ['hp', 'WhatsApp'],
              ['sekolah', 'Sekolah'],
              ['kecamatan', 'Kecamatan'],
            ] as const
          ).map(([n, l]) => (
            <label key={n} className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
              <input
                value={form[n]}
                list={n === 'nama' ? 'dl-santri' : n === 'guruNama' ? 'dl-guru' : undefined}
                onChange={(e) => {
                  const v = e.target.value
                  const cocok = n === 'nama' ? (d.santriLca ?? []).find((x) => x.nama.toLowerCase() === v.toLowerCase()) : undefined
                  setForm({ ...form, [n]: v, ...(cocok ? { guruNama: cocok.guruNama } : {}) })
                }}
                className={`${inputCls} h-11`}
                required={n === 'nama'}
                autoComplete="off"
              />
            </label>
          ))}
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Kategori</span>
            <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={`${inputCls} h-11`}>
              {kat.map((x) => (
                <option key={x.kode} value={x.kode}>
                  {x.nama}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Jenis kelamin</span>
            <select value={form.jk} onChange={(e) => setForm({ ...form, jk: e.target.value })} className={`${inputCls} h-11`}>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </label>
          <div className="sm:col-span-2 lg:col-span-4">
            <Btn type="submit" tone="gold">
              <Save className="h-4 w-4" /> Simpan peserta
            </Btn>
          </div>
        </form>
      )}
      <div className={`${panelCls} overflow-x-auto`}>
        <table className="w-full min-w-[1180px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border-soft)] text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              <th className="px-3 py-3 font-medium">Nomor</th>
              <th className="px-3 py-3 font-medium">Peserta</th>
              <th className="px-3 py-3 font-medium">Majelis / guru</th>
              <th className="px-3 py-3 font-medium">WhatsApp</th>
              <th className="px-3 py-3 font-medium">Video & berkas</th>
              <th className="px-3 py-3 font-medium">Hadir</th>
              <th className="px-3 py-3 font-medium">Juri</th>
              <th className="px-3 py-3 font-medium">Nilai</th>
              <th className="px-3 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const link = absUrl(`/kartu/${p.token}`)
              const editing = editId === p.id
              return (
                <Fragment key={p.id}>
                <tr className={`border-b border-[var(--color-border-soft)] last:border-0 ${editing ? 'bg-[oklch(20.5%_0.024_165_/_0.5)]' : ''}`}>
                  <td className="px-3 py-2.5 font-display font-bold tracking-[0.05em] text-[var(--color-accent)]">{p.nomor}</td>
                  <td className="px-3 py-2.5">
                    <span className="flex items-center gap-2">
                      {p.foto ? <img src={p.foto} alt="" className="h-8 w-8 rounded-full object-cover" /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--color-surface-2)] text-xs">{initials(p.nama)}</span>}
                      <span className="block text-[var(--color-text-primary)]">{p.nama}</span>
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {p.jk === 'P' ? 'Perempuan' : 'Laki-laki'}
                      {p.sekolah ? ` · ${p.sekolah}` : ''}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)]">
                    {p.majelis}
                    <span className="block text-xs text-[var(--color-text-muted)]">{p.guruNama || 'Umum'}</span>
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)]">{p.hp || '—'}</td>
                  <td className="px-3 py-2.5">
                    <span className="flex flex-wrap items-center gap-1.5">
                      {p.videoLink ? (
                        <a href={p.videoLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--color-border)] px-3 text-xs text-[var(--color-accent)]">
                          <Video className="h-3.5 w-3.5" /> Video
                        </a>
                      ) : (
                        <span className="text-xs text-[var(--color-text-muted)]">{p.videoViaWa ? 'Via WA' : '—'}</span>
                      )}
                      <button type="button" onClick={() => put(p.id, { verifikasi: !p.verifikasi })} aria-pressed={p.verifikasi} className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs ${p.verifikasi ? 'border-[oklch(75%_0.15_150_/_0.6)] text-[var(--color-success)]' : 'border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>
                        {p.verifikasi && <BadgeCheck className="h-3.5 w-3.5" />}
                        {p.verifikasi ? 'Terverifikasi' : 'Verifikasi'}
                      </button>
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <button type="button" onClick={() => put(p.id, { hadir: !p.hadir })} aria-pressed={p.hadir} className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs ${p.hadir ? 'border-[oklch(75%_0.15_150_/_0.6)] text-[var(--color-success)]' : 'border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>
                      {p.hadir ? <UserCheck className="h-3.5 w-3.5" /> : null}
                      {p.hadir ? 'Hadir' : 'Belum'}
                    </button>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[var(--color-text-secondary)]">
                    {p.juriNama?.length ? (
                      <ul className="grid gap-0.5">
                        {p.juriNama.map((n, i) => (
                          <li key={i} className="flex items-center gap-1">
                            <Gavel className="h-3 w-3 shrink-0 text-[var(--color-primary)]" />
                            {n}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[var(--color-text-muted)]">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {p.rekap.jumlahJuri ? <span className="mr-2 font-display text-lg font-bold text-[var(--color-accent)]">{fmt(p.rekap.nilaiAkhir)}<span className="text-xs text-[var(--color-text-muted)]">/{p.rekap.max}</span></span> : null}
                    <StatusBadge status={p.rekap.status} juri={p.rekap.jumlahJuri} butuh={p.rekap.butuhJuri} />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end gap-1.5">
                      <Btn tone={editing ? 'gold' : 'base'} onClick={() => setEditId(editing ? null : p.id)} title="Edit data santri">
                        <Pencil className="h-4 w-4" />
                      </Btn>
                      <Btn onClick={() => copy(link, 'Link peserta tersalin')} title="Salin link peserta">
                        <Link2 className="h-4 w-4" />
                      </Btn>
                      {p.hp && (
                        <a href={waLink(p.hp, `Assalamu'alaikum ${p.nama}.\nNomor peserta Imtihan: ${p.nomor}\nKartu peserta & nilai langsung:\n${link}`)} target="_blank" rel="noopener noreferrer" title="Kirim link via WhatsApp" aria-label="Kirim link via WhatsApp" className="inline-flex min-h-[40px] items-center rounded-lg border border-[oklch(75%_0.15_150_/_0.5)] px-3 text-[var(--color-success)] hover:bg-[oklch(75%_0.15_150_/_0.1)]">
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      )}
                      <Btn
                        tone="danger"
                        title="Hapus peserta"
                        onClick={() => {
                          if (window.confirm(`Hapus ${p.nomor} ${p.nama} beserta nilainya?`)) api(`/api/admin/peserta/${p.id}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Btn>
                    </div>
                  </td>
                </tr>
                {editing && (
                  <tr className="border-b border-[var(--color-border-soft)]">
                    <td colSpan={9} className="px-3 pb-4">
                      <EditPeserta p={p} k={k} kat={kat} onDone={() => setEditId(null)} />
                    </td>
                  </tr>
                )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">Belum ada peserta. Bagikan link pendaftaran dari tab Ringkasan.</p>}
      </div>
    </div>
  )
}

function EditPeserta({ p, k, kat, onDone }: { p: Peserta; k: string; kat: Kategori[]; onDone: () => void }) {
  const [f, setF] = useState({
    nama: p.nama,
    jk: p.jk === 'P' ? 'P' : 'L',
    tglLahir: p.tglLahir || '',
    kategori: p.kategori,
    majelis: p.majelis || '',
    guruNama: p.guruNama || '',
    sekolah: p.sekolah || '',
    kecamatan: p.kecamatan || '',
    hp: p.hp || '',
    wali: p.wali || '',
    alamat: p.alamat || '',
    materi: p.materi || '',
    videoLink: p.videoLink || '',
    videoViaWa: !!p.videoViaWa,
    izinPublikasi: p.izinPublikasi !== false,
  })
  const [foto, setFoto] = useState<string | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const shown = foto === undefined ? p.foto : foto
  const sudahDinilai = p.rekap.jumlahJuri > 0
  const set = (n: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [n]: v }))
  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const body = { ...f, ...(foto !== undefined ? { foto } : {}) }
      const r = await api<Peserta>(`/api/admin/peserta/${p.id}`, { method: 'PUT', key: k, body: JSON.stringify(body) })
      toast.success(r.nomor !== p.nomor ? `Disimpan. Nomor baru: ${r.nomor}` : `Data ${r.nama} disimpan`)
      onDone()
    } catch (x) {
      toast.error((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const teks = [
    ['nama', 'Nama lengkap'],
    ['majelis', 'Majelis'],
    ['guruNama', 'Guru ngaji'],
    ['hp', 'WhatsApp'],
    ['sekolah', 'Sekolah'],
    ['kecamatan', 'Kecamatan'],
    ['wali', 'Nama wali'],
    ['materi', 'Materi / surat'],
  ] as const
  return (
    <form onSubmit={save} className={`${panelCls} mt-1 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
      <p className="eyebrow sm:col-span-2 lg:col-span-4">
        Edit santri · {p.nomor}
      </p>
      {teks.map(([n, l]) => (
        <label key={n} className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
          <input value={f[n]} onChange={(e) => set(n, e.target.value)} list={n === 'guruNama' ? 'dl-guru' : undefined} type={n === 'hp' ? 'tel' : 'text'} className={`${inputCls} h-11`} required={n === 'nama'} autoComplete="off" />
        </label>
      ))}
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Jenis kelamin</span>
        <select value={f.jk} onChange={(e) => set('jk', e.target.value)} className={`${inputCls} h-11`}>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Tanggal lahir</span>
        <input type="date" value={f.tglLahir} onChange={(e) => set('tglLahir', e.target.value)} className={`${inputCls} h-11`} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Kategori</span>
        <select value={f.kategori} onChange={(e) => set('kategori', e.target.value)} disabled={sudahDinilai} className={`${inputCls} h-11 disabled:opacity-60`}>
          {kat.map((x) => (
            <option key={x.kode} value={x.kode}>
              {x.nama}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-xs text-[var(--color-text-muted)]">{sudahDinilai ? 'Sudah dinilai, kategori dikunci.' : f.kategori !== p.kategori ? 'Nomor peserta akan berganti.' : ''}</span>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Alamat</span>
        <input value={f.alamat} onChange={(e) => set('alamat', e.target.value)} className={`${inputCls} h-11`} autoComplete="off" />
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Link video bacaan</span>
        <input value={f.videoLink} onChange={(e) => set('videoLink', e.target.value)} type="url" placeholder="https://…" className={`${inputCls} h-11`} autoComplete="off" />
      </label>
      <div className="flex flex-col justify-end gap-2 text-sm text-[var(--color-text-secondary)] sm:col-span-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={f.videoViaWa} onChange={(e) => set('videoViaWa', e.target.checked)} className="h-5 w-5 accent-[oklch(86%_0.14_88)]" /> Video dikirim lewat WhatsApp
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={f.izinPublikasi} onChange={(e) => set('izinPublikasi', e.target.checked)} className="h-5 w-5 accent-[oklch(86%_0.14_88)]" /> Izinkan foto tampil di web
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm sm:col-span-2 lg:col-span-4">
        {shown ? <img src={shown} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-surface-2)] text-xs">{initials(f.nama)}</span>}
        <label className="cursor-pointer rounded-lg border border-[var(--color-border)] px-3 py-2">
          <Camera className="mr-1 inline h-4 w-4" /> {shown ? 'Ganti foto' : 'Unggah foto'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const fl = e.target.files?.[0]
              if (fl) setFoto(await compressImage(fl, 720))
            }}
          />
        </label>
        {shown && (
          <button type="button" className="text-[var(--color-error)]" onClick={() => setFoto(null)}>
            Hapus foto
          </button>
        )}
        <div className="ml-auto flex gap-2">
          <Btn onClick={onDone}>Batal</Btn>
          <Btn type="submit" tone="gold" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan perubahan
          </Btn>
        </div>
      </div>
    </form>
  )
}

function JuriTab({ d, k, kat }: { d: Data; k: string; kat: Kategori[] }) {
  const [nama, setNama] = useState('')
  const [hp, setHp] = useState('')
  const [bidang, setBidang] = useState('')
  const [pilih, setPilih] = useState<string[]>([])
  const [edit, setEdit] = useState<Juri | null>(null)
  const [busy, setBusy] = useState(false)
  const add = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const j = await api<Juri>('/api/admin/juri', { method: 'POST', key: k, body: JSON.stringify({ nama, hp, bidang, kategori: pilih }) })
      toast.success(`Link juri ${j.nama} siap dibagikan`)
      setNama('')
      setHp('')
    } catch (x) {
      toast.error((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const put = (id: string, body: object) => api(`/api/admin/juri/${id}`, { method: 'PUT', key: k, body: JSON.stringify(body) }).catch((e) => toast.error(e.message))
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <form onSubmit={add} className={`${panelCls} grid content-start gap-4 p-5 lg:col-span-4`}>
        <p className="eyebrow">Tambah juri</p>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Nama juri</span>
          <input value={nama} onChange={(e) => setNama(e.target.value)} list="dl-guru" className={inputCls} placeholder="Pilih dari daftar guru LCA atau ketik" autoComplete="off" required />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">WhatsApp (untuk kirim link)</span>
          <input value={hp} onChange={(e) => setHp(e.target.value)} className={inputCls} type="tel" placeholder="0812…" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Bidang penilaian</span>
          <input value={bidang} onChange={(e) => setBidang(e.target.value)} className={inputCls} placeholder="Tajwid / Makhroj & Lagam / Tahfizh" />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm text-[var(--color-text-secondary)]">Kategori yang dinilai</legend>
          <div className="flex flex-wrap gap-2">
            {kat.map((x) => (
              <button key={x.kode} type="button" data-active={pilih.includes(x.kode)} aria-pressed={pilih.includes(x.kode)} onClick={() => setPilih((p) => (p.includes(x.kode) ? p.filter((y) => y !== x.kode) : [...p, x.kode]))} className="chip !min-h-[40px]">
                {x.nama}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="submit" disabled={busy || !nama || !pilih.length} className="btn-ghost justify-center">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Buat link juri
        </button>
        <p className="text-xs text-[var(--color-text-muted)]">Setiap juri mendapat link pribadi. Siapa pun yang memegang link itu bisa memberi nilai atas nama juri tersebut, jadi kirim langsung ke juri yang bersangkutan.</p>
      </form>
      <div className="grid content-start gap-3 lg:col-span-8">
        {d.juri.length === 0 && <Notice title="Belum ada juri">Tambahkan juri di formulir sebelah kiri, lalu kirim link pribadinya.</Notice>}
        {d.juri.map((j) => {
          const link = absUrl(`/juri/${j.token}`)
          return (
            <article key={j.id} className={`lumen-card p-4 ${j.aktif ? '' : 'opacity-60'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {j.foto ? <img src={j.foto} alt="" className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--color-surface-2)] font-display font-bold">{initials(j.nama)}</span>}
                  <div>
                  <p className="font-display text-lg font-bold uppercase tracking-[0.06em]">{j.nama}</p>
                  {j.bidang && <p className="text-sm text-[var(--color-accent)]">{j.bidang}</p>}
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {j.kategori.map((x) => kat.find((y) => y.kode === x)?.nama ?? x).join(' · ')} · {j.dinilai} nilai masuk{j.aktif ? '' : ' · nonaktif'}
                    {j.tampil ? '' : ' · profil disembunyikan'}
                  </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Btn onClick={() => copy(link, 'Link juri tersalin')} title="Salin link juri">
                    <Copy className="h-4 w-4" /> Salin
                  </Btn>
                  <a href={waLink(j.hp || '', `Assalamu'alaikum ${j.nama}.\nBerikut link ruang juri Imtihan LCA (khusus untuk Anda, jangan dibagikan):\n${link}`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[oklch(75%_0.15_150_/_0.5)] px-3 text-sm text-[var(--color-success)] hover:bg-[oklch(75%_0.15_150_/_0.1)]">
                    <MessageCircle className="h-4 w-4" /> Kirim WA
                  </a>
                  <Btn onClick={() => window.confirm('Buat link baru? Link lama langsung tidak berlaku.') && put(j.id, { resetToken: true })} title="Buat link baru">
                    <RefreshCw className="h-4 w-4" />
                  </Btn>
                  <Btn onClick={() => setEdit(edit?.id === j.id ? null : j)}>Profil</Btn>
                  <Btn onClick={() => put(j.id, { aktif: !j.aktif })}>{j.aktif ? 'Nonaktifkan' : 'Aktifkan'}</Btn>
                  <Btn
                    tone="danger"
                    title="Hapus juri"
                    onClick={() => {
                      const paksa = j.dinilai > 0
                      if (window.confirm(paksa ? `Hapus ${j.nama} BESERTA ${j.dinilai} nilainya?` : `Hapus juri ${j.nama}?`)) api(`/api/admin/juri/${j.id}${paksa ? '?paksa=1' : ''}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Btn>
                </div>
              </div>
              <code className="mt-3 block break-all rounded-md bg-[oklch(10%_0.014_168_/_0.6)] px-3 py-2 text-xs text-[var(--color-text-secondary)]">{link}</code>
              {edit?.id === j.id && <JuriProfil j={j} kat={kat} onSave={(b) => put(j.id, b).then(() => (toast.success('Profil juri disimpan'), setEdit(null)))} />}
            </article>
          )
        })}
      </div>
    </div>
  )
}

function JuriProfil({ j, kat, onSave }: { j: Juri; kat: Kategori[]; onSave: (b: object) => void }) {
  const [f, setF] = useState({ nama: j.nama, hp: j.hp || '', bidang: j.bidang || '', bio: j.bio || '', tampil: j.tampil !== false, kategori: j.kategori })
  const [foto, setFoto] = useState<string | null | undefined>(undefined)
  const shown = foto === undefined ? j.foto : foto
  return (
    <div className="mt-4 grid gap-3 border-t border-[var(--color-border-soft)] pt-4 sm:grid-cols-2">
      {(
        [
          ['nama', 'Nama'],
          ['hp', 'WhatsApp'],
          ['bidang', 'Bidang penilaian'],
        ] as const
      ).map(([n, l]) => (
        <label key={n} className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
          <input value={f[n]} onChange={(e) => setF({ ...f, [n]: e.target.value })} list={n === 'nama' ? 'dl-guru' : undefined} autoComplete="off" className={`${inputCls} h-11`} />
        </label>
      ))}
      <div className="flex items-center gap-3 text-sm">
        {shown ? <img src={shown} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-surface-2)]"><Camera className="h-5 w-5" /></span>}
        <label className="cursor-pointer rounded-lg border border-[var(--color-border)] px-3 py-2">
          Unggah foto
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const fl = e.target.files?.[0]; if (fl) setFoto(await compressImage(fl, 640)) }} />
        </label>
        {shown && <button type="button" className="text-[var(--color-error)]" onClick={() => setFoto(null)}>Hapus</button>}
      </div>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block text-[var(--color-text-secondary)]">Profil singkat (tampil di halaman Dewan Juri)</span>
        <textarea value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} rows={3} className={`${inputCls} py-3`} placeholder="Pendidikan, sanad, pengalaman mengajar…" />
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        {kat.map((x) => (
          <button key={x.kode} type="button" data-active={f.kategori.includes(x.kode)} onClick={() => setF({ ...f, kategori: f.kategori.includes(x.kode) ? f.kategori.filter((y) => y !== x.kode) : [...f.kategori, x.kode] })} className="chip !min-h-[38px]">
            {x.nama}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <input type="checkbox" checked={f.tampil} onChange={(e) => setF({ ...f, tampil: e.target.checked })} className="h-5 w-5 accent-[oklch(86%_0.14_88)]" /> Tampilkan profil di web
        </label>
      </div>
      <div className="sm:col-span-2">
        <Btn tone="gold" onClick={() => onSave({ ...f, ...(foto !== undefined ? { foto } : {}) })}>
          <Save className="h-4 w-4" /> Simpan profil
        </Btn>
      </div>
    </div>
  )
}

function NilaiTab({ d, k }: { d: Data; k: string }) {
  const pm = new Map(d.peserta.map((p) => [p.id, p]))
  const list = [...d.nilai].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return (
    <div className={`${panelCls} overflow-x-auto`}>
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border-soft)] text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            <th className="px-3 py-3 font-medium">Waktu</th>
            <th className="px-3 py-3 font-medium">Peserta</th>
            <th className="px-3 py-3 font-medium">Juri</th>
            <th className="px-2 py-3 font-medium">Kode</th>
            {ERROR_TYPES.map((t) => (
              <th key={t.id} className="px-2 py-3 text-center font-medium">
                {t.label.split(' ')[0]}
              </th>
            ))}
            <th className="px-3 py-3 text-right font-medium">Nilai</th>
            <th className="px-3 py-3" />
          </tr>
        </thead>
        <tbody>
          {list.map((n) => {
            const p = pm.get(n.pesertaId)
            return (
              <tr key={n.id} className="border-b border-[var(--color-border-soft)] last:border-0">
                <td className="px-3 py-2.5 text-[var(--color-text-muted)]">{new Date(n.updatedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
                <td className="px-3 py-2.5">
                  <span className="font-display font-bold text-[var(--color-accent)]">{p?.nomor}</span> {p?.nama}
                </td>
                <td className="px-3 py-2.5 text-[var(--color-text-secondary)]">{n.juri}</td>
                <td className="px-2 py-2.5 text-[var(--color-text-muted)]">{n.kode || '—'}</td>
                {ERROR_TYPES.map((t) => (
                  <td key={t.id} className="px-2 py-2.5 text-center tabular-nums">
                    {n.counts?.[t.id] || 0}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right font-display text-lg font-bold text-[var(--color-accent)]">
                  {fmt(n.hasil.total)}
                  <span className="text-xs text-[var(--color-text-muted)]">/{n.hasil.max}</span>
                  {n.hasil.tajwidGrade && <span className="ml-1 text-xs text-[var(--color-text-secondary)]">{n.hasil.tajwidGrade}</span>}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <Btn tone="danger" title="Hapus nilai ini" onClick={() => window.confirm('Hapus nilai ini?') && api(`/api/admin/nilai/${n.id}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))}>
                    <Trash2 className="h-4 w-4" />
                  </Btn>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {list.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">Belum ada nilai masuk.</p>}
    </div>
  )
}

function PanitiaTab({ d, k }: { d: Data; k: string }) {
  const [f, setF] = useState({ nama: '', jabatan: '', seksi: '', hp: '' })
  const add = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api('/api/admin/panitia', { method: 'POST', key: k, body: JSON.stringify(f) })
      setF({ nama: '', jabatan: f.jabatan, seksi: f.seksi, hp: '' })
    } catch (x) {
      toast.error((x as Error).message)
    }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <form onSubmit={add} className={`${panelCls} grid content-start gap-3 p-5 lg:col-span-4`}>
        <p className="eyebrow">Tambah anggota panitia</p>
        {(
          [
            ['nama', 'Nama', true],
            ['jabatan', 'Jabatan (Ketua, Sekretaris, Anggota…)', false],
            ['seksi', 'Seksi (Acara, Konsumsi, Penguji…)', false],
            ['hp', 'WhatsApp (tidak ditampilkan)', false],
          ] as const
        ).map(([n, l, r]) => (
          <label key={n} className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
            <input value={f[n]} onChange={(e) => setF({ ...f, [n]: e.target.value })} className={`${inputCls} h-11`} required={r} />
          </label>
        ))}
        <Btn type="submit" tone="gold">
          <Plus className="h-4 w-4" /> Tambahkan
        </Btn>
        <p className="text-xs text-[var(--color-text-muted)]">Nama, jabatan, dan seksi tampil di halaman Panitia Imtihan.</p>
      </form>
      <div className={`${panelCls} lg:col-span-8`}>
        {d.panitia.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">Susunan panitia belum diisi.</p>}
        <ul>
          {d.panitia.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-soft)] px-4 py-3 last:border-0">
              <div>
                <p className="text-[var(--color-text-primary)]">{a.nama}</p>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {a.jabatan}
                  {a.seksi ? ` · ${a.seksi}` : ''}
                  {a.hp ? ` · ${a.hp}` : ''}
                </p>
              </div>
              <div className="flex gap-1.5">
                <Btn onClick={() => api(`/api/admin/panitia/${a.id}`, { method: 'PUT', key: k, body: JSON.stringify({ tampil: !a.tampil }) })}>{a.tampil ? 'Tampil' : 'Disembunyikan'}</Btn>
                <Btn tone="danger" title="Hapus" onClick={() => window.confirm(`Hapus ${a.nama}?`) && api(`/api/admin/panitia/${a.id}`, { method: 'DELETE', key: k })}>
                  <Trash2 className="h-4 w-4" />
                </Btn>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function GuruTab({ d, k }: { d: Data; k: string }) {
  const [f, setF] = useState({ nama: '', kantor: '', majelis: '' })
  const [teks, setTeks] = useState('')
  const [q, setQ] = useState('')
  const add = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api('/api/admin/guru', { method: 'POST', key: k, body: JSON.stringify(f) })
      setF({ nama: '', kantor: f.kantor, majelis: '' })
    } catch (x) {
      toast.error((x as Error).message)
    }
  }
  const impor = async () => {
    try {
      const r = await api<{ tambah: number; perbarui: number }>('/api/admin/guru/impor', { method: 'POST', key: k, body: JSON.stringify({ teks }) })
      toast.success(`${r.tambah} guru ditambahkan, ${r.perbarui} diperbarui`)
      setTeks('')
    } catch (x) {
      toast.error((x as Error).message)
    }
  }
  const list = d.guru.filter((g) => !q || `${g.nama} ${g.kantor} ${g.majelis}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="grid content-start gap-5 lg:col-span-5">
        <form onSubmit={add} className={`${panelCls} grid gap-3 p-5`}>
          <p className="eyebrow">Tambah guru ngaji</p>
          {(
            [
              ['nama', 'Nama guru', true],
              ['kantor', 'Kantor cabang', false],
              ['majelis', 'Majelis / lokasi mengajar', false],
            ] as const
          ).map(([n, l, r]) => (
            <label key={n} className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
              <input value={f[n]} onChange={(e) => setF({ ...f, [n]: e.target.value })} className={`${inputCls} h-11`} required={r} />
            </label>
          ))}
          <Btn type="submit" tone="gold">
            <Plus className="h-4 w-4" /> Tambahkan
          </Btn>
        </form>
        <div className={`${panelCls} grid gap-3 p-5`}>
          <p className="eyebrow">Impor dari LCA Online / Excel</p>
          <p className="text-sm text-[var(--color-text-muted)]">Salin kolom dari spreadsheet lalu tempel. Satu baris satu guru: <code>Nama;Kantor;Majelis</code> (pemisah titik koma atau tab). Nama yang sudah ada akan diperbarui.</p>
          <textarea value={teks} onChange={(e) => setTeks(e.target.value)} rows={6} className={`${inputCls} py-3 font-mono text-sm`} placeholder={'Ust. Ahmad;Kancab 2 Katapang;Majelis Al-Ikhlas\nUstz. Siti;Kancab 2 Katapang;RW 05'} />
          <Btn tone="gold" disabled={!teks.trim()} onClick={impor}>
            <Upload className="h-4 w-4" /> Impor
          </Btn>
        </div>
      </div>
      <div className={`${panelCls} lg:col-span-7`}>
        <div className="border-b border-[var(--color-border-soft)] p-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari di ${d.guru.length} guru`} className={`${inputCls} h-11`} />
        </div>
        <ul className="max-h-[640px] overflow-y-auto">
          {list.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 border-b border-[var(--color-border-soft)] px-4 py-2.5 last:border-0">
              <div>
                <p className="text-[var(--color-text-primary)]">{g.nama}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {[g.kantor, g.majelis].filter(Boolean).join(' · ') || '—'} · {g.santri} santri terdaftar
                </p>
              </div>
              <Btn tone="danger" title={`Hapus ${g.nama}`} onClick={() => window.confirm(`Hapus ${g.nama} dari daftar guru?`) && api(`/api/admin/guru/${g.id}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))}>
                <Trash2 className="h-4 w-4" />
              </Btn>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">Belum ada guru.</p>}
      </div>
    </div>
  )
}

function SantriTab({ d, k }: { d: Data; k: string }) {
  const [q, setQ] = useState('')
  const [guru, setGuru] = useState('semua')
  const [teks, setTeks] = useState('')
  const all = d.santriLca ?? []
  const list = all.filter((x) => (guru === 'semua' || x.guruNama === guru) && (!q || `${x.nama} ${x.guruNama}`.toLowerCase().includes(q.toLowerCase())))
  const guruList = [...new Set(all.map((x) => x.guruNama).filter(Boolean))].sort()
  const impor = async () => {
    try {
      const r = await api<{ tambah: number; total: number }>('/api/admin/santri-lca/impor', { method: 'POST', key: k, body: JSON.stringify({ teks }) })
      toast.success(`${r.tambah} santri ditambahkan. Total ${r.total}.`)
      setTeks('')
    } catch (x) {
      toast.error((x as Error).message)
    }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="grid content-start gap-5 lg:col-span-4">
        <div className={`${panelCls} grid gap-2 p-5`}>
          <p className="eyebrow">Data santri LCA Online</p>
          <p className="display text-[2.75rem] leading-none text-gold-glow">{all.length}</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            Nama santri dan gurunya dari Data KBM LCA Online (Agustus–November 2026). Dipakai sebagai daftar pilihan nama di formulir pendaftaran: memilih nama otomatis mengisi guru ngajinya. Publik hanya bisa mencari (maks. 8 hasil), tanpa HP atau alamat.
          </p>
          <p className="text-sm text-[var(--color-text-secondary)]">{all.filter((x) => x.terdaftar).length} sudah mendaftar Imtihan.</p>
        </div>
        <div className={`${panelCls} grid gap-3 p-5`}>
          <p className="eyebrow">Tambah / impor santri</p>
          <p className="text-sm text-[var(--color-text-muted)]">Satu baris satu santri: <code>Nama;Guru</code>. Nama yang sama dengan guru yang sama dilewati.</p>
          <textarea value={teks} onChange={(e) => setTeks(e.target.value)} rows={6} className={`${inputCls} py-3 font-mono text-sm`} placeholder={'Aisyah Putri;Dini Oktavia\nMuhammad Fatih;Tanudin'} />
          <Btn tone="gold" disabled={!teks.trim()} onClick={impor}>
            <Upload className="h-4 w-4" /> Impor
          </Btn>
        </div>
      </div>
      <div className={`${panelCls} lg:col-span-8`}>
        <div className="flex flex-wrap gap-2 border-b border-[var(--color-border-soft)] p-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari di ${all.length} santri`} className={`${inputCls} h-11 min-w-[200px] flex-1`} />
          <select value={guru} onChange={(e) => setGuru(e.target.value)} className={`${inputCls} h-11 w-auto`} aria-label="Saring guru">
            <option value="semua">Semua guru ({guruList.length})</option>
            {guruList.map((g) => (
              <option key={g} value={g}>
                {g} ({all.filter((x) => x.guruNama === g).length})
              </option>
            ))}
          </select>
        </div>
        <ul className="max-h-[640px] overflow-y-auto">
          {list.slice(0, 300).map((x) => (
            <li key={x.id} className="flex items-center justify-between gap-3 border-b border-[var(--color-border-soft)] px-4 py-2.5 last:border-0">
              <div className="min-w-0">
                <p className="truncate text-[var(--color-text-primary)]">
                  {x.nama} {x.terdaftar && <span className="ml-1 rounded-full border border-[oklch(75%_0.15_150_/_0.6)] px-2 py-0.5 text-[0.7rem] text-[var(--color-success)]">terdaftar</span>}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Santri {x.guruNama || '—'} · {x.sumber}
                </p>
              </div>
              <Btn tone="danger" title={`Hapus ${x.nama}`} onClick={() => window.confirm(`Hapus ${x.nama} dari daftar santri?`) && api(`/api/admin/santri-lca/${x.id}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))}>
                <Trash2 className="h-4 w-4" />
              </Btn>
            </li>
          ))}
        </ul>
        {list.length > 300 && <p className="p-3 text-center text-xs text-[var(--color-text-muted)]">Menampilkan 300 dari {list.length}. Persempit pencarian.</p>}
        {list.length === 0 && <p className="p-8 text-center text-[var(--color-text-muted)]">Tidak ada santri yang cocok.</p>}
      </div>
    </div>
  )
}

const SLOT_INFO: [string, string, string][] = [
  ['soal-tahsin', 'Soal Imtihan Tahsin (PDF)', 'Hanya bisa dibuka juri Tahsin lewat link juri.'],
  ['soal-tahfiz', 'Soal Imtihan Tahfizh (PDF)', 'Hanya bisa dibuka juri Tahfizh lewat link juri.'],
  ['teks-mc', 'Teks MC', 'Khusus panitia.'],
  ['lpj', 'LPJ Haflah Imtihan', 'Khusus panitia.'],
  ['lain', 'Dokumen lain', 'Khusus panitia.'],
]
const PUBLIK: [string, string][] = [
  ['/dokumen/proposal-haflah-imtihan-8.pdf', 'Proposal Haflah Imtihan Ke-8'],
  ['/dokumen/rundown-imtihan-8.xlsx', 'Rundown acara Imtihan Ke-8'],
  ['/dokumen/denah-imtihan-8.pdf', 'Denah lokasi & Kancab 3'],
  ['/dokumen/format-penilaian-tahsin.xlsx', 'Format penilaian Tahsin'],
  ['/dokumen/format-penilaian-tahfizh.pdf', 'Format penilaian Tahfizh'],
  ['/dokumen/pamflet-imtihan-8.jpg', 'Pamflet pendaftaran'],
]

function DokumenTab({ d, k }: { d: Data; k: string }) {
  const [busy, setBusy] = useState('')
  const upload = async (slot: string, file: File) => {
    setBusy(slot)
    try {
      const res = await fetch(`/api/admin/dokumen/${slot}`, { method: 'POST', headers: { 'x-panitia-key': k, 'Content-Type': file.type || 'application/octet-stream', 'x-filename': encodeURIComponent(file.name) }, body: file })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error || 'Gagal mengunggah')
      toast.success(`${file.name} tersimpan`)
    } catch (x) {
      toast.error((x as Error).message)
    } finally {
      setBusy('')
    }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className={`${panelCls} lg:col-span-7`}>
        <p className="eyebrow p-5 pb-2">Dokumen rahasia (tidak tampil di web)</p>
        <ul>
          {SLOT_INFO.map(([slot, judul, ket]) => {
            const doc = d.dokumen?.[slot]
            return (
              <li key={slot} className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-soft)] px-5 py-4">
                <div className="min-w-0">
                  <p className="font-medium text-[var(--color-text-primary)]">{judul}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{doc ? `${doc.nama} · ${Math.round(doc.size / 1024)} KB · ${new Date(doc.updatedAt).toLocaleString('id-ID')}` : 'Belum diunggah'} · {ket}</p>
                </div>
                <div className="flex gap-1.5">
                  {doc && (
                    <a href={`/api/admin/dokumen/${slot}?key=${encodeURIComponent(k)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)]">
                      <Eye className="h-4 w-4" /> Buka
                    </a>
                  )}
                  <label className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-accent)] bg-[oklch(86%_0.14_88_/_0.12)] px-3 text-sm ${busy === slot ? 'opacity-50' : ''}`}>
                    {busy === slot ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />} {doc ? 'Ganti' : 'Unggah'}
                    <input type="file" accept={slot.startsWith('soal') ? 'application/pdf' : '.pdf,.doc,.docx,.xls,.xlsx,image/*'} className="sr-only" disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(slot, f) }} />
                  </label>
                  {doc && (
                    <Btn tone="danger" title="Hapus dokumen" onClick={() => window.confirm(`Hapus ${judul}?`) && api(`/api/admin/dokumen/${slot}`, { method: 'DELETE', key: k }).catch((e) => toast.error(e.message))}>
                      <Trash2 className="h-4 w-4" />
                    </Btn>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        <p className="border-t border-[var(--color-border-soft)] p-5 text-xs text-[var(--color-text-muted)]">Soal PDF yang memuat tulisan “KODE A”, “KODE B”, dst. otomatis dipetakan per halaman, sehingga juri cukup memilih kode yang diambil peserta.</p>
      </div>
      <div className={`${panelCls} p-5 lg:col-span-5`}>
        <p className="eyebrow">Dokumen publik di web</p>
        <ul className="mt-3 grid gap-2">
          {PUBLIK.map(([u, l]) => (
            <li key={u}>
              <a href={u} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-[var(--color-border-soft)] px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
                {l} <Download className="h-4 w-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Pengaturan({ d, k }: { d: Data; k: string }) {
  const [s, setS] = useState(d.settings)
  const [busy, setBusy] = useState(false)
  const [syarat, setSyarat] = useState(d.settings.syarat.join('\n'))
  const [tujuan, setTujuan] = useState(d.settings.konten.tujuan.join('\n'))
  const toLines = (l: { url: string; judul: string; tahun: string }[]) => (l ?? []).map((x) => [x.url, x.judul, x.tahun].filter(Boolean).join(' | ')).join('\n')
  const [posts, setPosts] = useState(toLines(d.settings.medsosPosts))
  useEffect(() => {
    setS(d.settings)
    setSyarat(d.settings.syarat.join('\n'))
    setTujuan(d.settings.konten.tujuan.join('\n'))
    setPosts(toLines(d.settings.medsosPosts))
  }, [d.settings])
  const save = async (patch: object) => {
    setBusy(true)
    try {
      await api('/api/admin/settings', { method: 'PUT', key: k, body: JSON.stringify(patch) })
      toast.success('Pengaturan disimpan')
    } catch (x) {
      toast.error((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  type ToggleName = 'pendaftaranDibuka' | 'tampilkanPeringkat' | 'tampilkanProfilSantri' | 'umumkanJuara' | 'kunciPenilaian'
  const Toggle = ({ name, label, desc }: { name: ToggleName; label: string; desc: string }) => (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--color-border-soft)] p-4">
      <span>
        <span className="block font-medium text-[var(--color-text-primary)]">{label}</span>
        <span className="text-sm text-[var(--color-text-muted)]">{desc}</span>
      </span>
      <input type="checkbox" checked={s[name]} onChange={(e) => save({ [name]: e.target.checked })} className="mt-1 h-5 w-5 accent-[oklch(86%_0.14_88)]" />
    </label>
  )
  const Num = ({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (n: number) => void; step?: number }) => (
    <label className="block text-sm">
      <span className="mb-1 block text-[var(--color-text-secondary)]">{label}</span>
      <input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className={`${inputCls} h-11`} />
    </label>
  )
  const R = s.rules
  const setJadwal = (i: number, patch: Partial<JadwalItem>) => setS({ ...s, jadwal: s.jadwal.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${panelCls} grid content-start gap-3 p-5`}>
        <p className="eyebrow">Status</p>
        <Toggle name="pendaftaranDibuka" label="Pendaftaran dibuka" desc="Formulir pendaftaran bisa diisi calon peserta." />
        <Toggle name="tampilkanProfilSantri" label="Tampilkan profil santri" desc="Halaman Santri menampilkan peserta yang mengizinkan publikasi." />
        <Toggle name="tampilkanPeringkat" label="Tampilkan papan nilai umum" desc="Nilai dan peringkat bisa dilihat siapa pun." />
        <Toggle name="umumkanJuara" label="Umumkan juara" desc="Halaman Juara menampilkan juara 1–3 tiap kategori Imtihan tahun ini." />
        <Toggle name="kunciPenilaian" label="Kunci penilaian" desc="Juri tidak bisa menambah atau mengubah nilai lagi." />
      </div>
      <div className={`${panelCls} grid content-start gap-3 p-5`}>
        <p className="eyebrow">Acara</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ['nama', 'Nama acara'],
              ['tema', 'Tema'],
              ['tanggalTeks', 'Tanggal (teks)'],
              ['tanggalISO', 'Waktu mulai (untuk hitung mundur)'],
              ['hijriTeks', 'Tanggal hijriah'],
              ['jam', 'Jam'],
              ['tempat', 'Tempat'],
              ['alamat', 'Alamat'],
              ['tempat2', 'Lokasi ujian ke-2'],
              ['kapasitas', 'Kapasitas'],
              ['kontakNama', 'Kontak 1 · nama'],
              ['kontakHp', 'Kontak 1 · WA'],
              ['kontak2Nama', 'Kontak 2 · nama'],
              ['kontak2Hp', 'Kontak 2 · WA'],
            ] as const
          ).map(([n, l]) => (
            <label key={n} className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">{l}</span>
              <input value={String(s.acara[n] ?? '')} onChange={(e) => setS({ ...s, acara: { ...s.acara, [n]: e.target.value } })} className={`${inputCls} h-11`} />
            </label>
          ))}
        </div>
        <Btn tone="gold" disabled={busy} onClick={() => save({ acara: s.acara })}>
          <Save className="h-4 w-4" /> Simpan data acara
        </Btn>
      </div>
      <div className={`${panelCls} grid content-start gap-4 p-5 lg:col-span-2`}>
        <p className="eyebrow">Aturan penilaian</p>
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">Tahsin · potongan per kesalahan bacaan</p>
        <div className="grid gap-3 sm:grid-cols-4">
          {ERROR_TYPES.map((t) => (
            <Num key={t.id} label={t.label} step={0.5} value={R.bobot[t.id]} onChange={(n) => setS({ ...s, rules: { ...R, bobot: { ...R.bobot, [t.id]: n } } })} />
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <Num label="Nilai bacaan maks." value={R.tahsin.bacaanMax} onChange={(n) => setS({ ...s, rules: { ...R, tahsin: { ...R.tahsin, bacaanMax: n } } })} />
          <Num label="Nilai bacaan min." value={R.tahsin.bacaanMin} onChange={(n) => setS({ ...s, rules: { ...R, tahsin: { ...R.tahsin, bacaanMin: n } } })} />
          <Num label="Jumlah soal kuis" value={R.tahsin.kuisSoal} onChange={(n) => setS({ ...s, rules: { ...R, tahsin: { ...R.tahsin, kuisSoal: n } } })} />
          <Num label="Poin per soal kuis" value={R.tahsin.kuisPoin} onChange={(n) => setS({ ...s, rules: { ...R, tahsin: { ...R.tahsin, kuisPoin: n } } })} />
        </div>
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">Tahfizh</p>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              ['p1Max', 'Poin 1 maks.'],
              ['p1Min', 'Poin 1 min.'],
              ['p1Potong', 'Potongan per salah hafalan'],
              ['butir', 'Soal per poin'],
              ['poinButir', 'Nilai per soal'],
              ['poinSebagian', 'Nilai sebagian'],
            ] as const
          ).map(([n, l]) => (
            <Num key={n} label={l} value={R.tahfiz[n]} onChange={(v) => setS({ ...s, rules: { ...R, tahfiz: { ...R.tahfiz, [n]: v } } })} />
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Nilai akhir</span>
            <select value={s.metode} onChange={(e) => setS({ ...s, metode: e.target.value as 'rata' | 'jumlah' })} className={`${inputCls} h-11`}>
              <option value="rata">Rata-rata semua juri</option>
              <option value="jumlah">Jumlah nilai semua juri</option>
            </select>
          </label>
          <Num label="Juri per peserta (agar final)" value={s.jumlahJuri} onChange={(n) => setS({ ...s, jumlahJuri: n })} />
          <Num label="Batas lulus (%)" value={s.batasLulus} onChange={(n) => setS({ ...s, batasLulus: n })} />
        </div>
        <div>
          <Btn tone="gold" disabled={busy} onClick={() => save({ rules: s.rules, metode: s.metode, jumlahJuri: s.jumlahJuri, batasLulus: s.batasLulus })}>
            <Save className="h-4 w-4" /> Simpan aturan penilaian
          </Btn>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">Perubahan aturan langsung menghitung ulang semua nilai yang sudah masuk.</p>
        </div>
      </div>
      <div className={`${panelCls} grid content-start gap-3 p-5 lg:col-span-2`}>
        <p className="eyebrow">Jadwal / rundown</p>
        {s.jadwal.map((x, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[120px_1fr_180px_140px_44px]">
            <input value={x.waktu} onChange={(e) => setJadwal(i, { waktu: e.target.value })} className={`${inputCls} h-10`} placeholder="07.00" aria-label="Waktu" />
            <input value={x.acara} onChange={(e) => setJadwal(i, { acara: e.target.value })} className={`${inputCls} h-10`} placeholder="Acara" aria-label="Acara" />
            <input value={x.pj} onChange={(e) => setJadwal(i, { pj: e.target.value })} className={`${inputCls} h-10`} placeholder="Penanggung jawab" aria-label="PJ" />
            <input value={x.tempat} onChange={(e) => setJadwal(i, { tempat: e.target.value })} className={`${inputCls} h-10`} placeholder="Tempat" aria-label="Tempat" />
            <Btn tone="danger" title="Hapus baris" onClick={() => setS({ ...s, jadwal: s.jadwal.filter((_, j) => j !== i) })}>
              <Trash2 className="h-4 w-4" />
            </Btn>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => setS({ ...s, jadwal: [...s.jadwal, { waktu: '', acara: '', pj: '', tempat: '' }] })}>
            <Plus className="h-4 w-4" /> Tambah baris
          </Btn>
          <Btn tone="gold" disabled={busy} onClick={() => save({ jadwal: s.jadwal })}>
            <Save className="h-4 w-4" /> Simpan jadwal
          </Btn>
        </div>
      </div>
      <div className={`${panelCls} grid content-start gap-3 p-5`}>
        <p className="eyebrow">Syarat & tujuan</p>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Syarat peserta (satu per baris)</span>
          <textarea value={syarat} onChange={(e) => setSyarat(e.target.value)} rows={5} className={`${inputCls} py-3`} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Tujuan Imtihan (satu per baris)</span>
          <textarea value={tujuan} onChange={(e) => setTujuan(e.target.value)} rows={5} className={`${inputCls} py-3`} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Maksud</span>
          <textarea value={s.konten.maksud} onChange={(e) => setS({ ...s, konten: { ...s.konten, maksud: e.target.value } })} rows={3} className={`${inputCls} py-3`} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Latar belakang</span>
          <textarea value={s.konten.latar} onChange={(e) => setS({ ...s, konten: { ...s.konten, latar: e.target.value } })} rows={4} className={`${inputCls} py-3`} />
        </label>
        <Btn tone="gold" disabled={busy} onClick={() => save({ syarat: syarat.split('\n'), konten: { ...s.konten, tujuan: tujuan.split('\n') } })}>
          <Save className="h-4 w-4" /> Simpan teks
        </Btn>
      </div>
      <div className={`${panelCls} grid content-start gap-3 p-5 lg:col-span-2`}>
        <p className="eyebrow">Postingan Imtihan di medsos (halaman /medsos)</p>
        <p className="text-sm text-[var(--color-text-muted)]">
          Tempel link postingan Instagram, TikTok, Facebook, atau YouTube LCA yang memuat Imtihan. Satu baris satu postingan: <code>link | judul | tahun</code>. Postingan langsung tampil sebagai sematan di halaman Medsos.
        </p>
        <textarea value={posts} onChange={(e) => setPosts(e.target.value)} rows={6} className={`${inputCls} py-3 font-mono text-sm`} placeholder={'https://www.instagram.com/p/XXXX/ | Juara Imtihan Ke-7 | 2025\nhttps://www.tiktok.com/@lembagacerdasalquran23/video/123 | Suasana Imtihan | 2025'} />
        <div>
          <Btn
            tone="gold"
            disabled={busy}
            onClick={() =>
              save({
                medsosPosts: posts
                  .split('\n')
                  .map((l) => l.split('|').map((x) => x.trim()))
                  .filter(([u]) => /^https?:\/\//.test(u || ''))
                  .map(([url, judul = '', tahun = '']) => ({ url, judul, tahun })),
              })
            }
          >
            <Save className="h-4 w-4" /> Simpan postingan medsos
          </Btn>
        </div>
      </div>
      <div className={`${panelCls} grid content-start gap-3 p-5`}>
        <p className="eyebrow">Donasi</p>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-text-secondary)]">Link Midtrans</span>
          <input value={s.donasi.midtrans} onChange={(e) => setS({ ...s, donasi: { ...s.donasi, midtrans: e.target.value } })} className={`${inputCls} h-11`} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">WA konfirmasi</span>
            <input value={s.donasi.waKonfirmasi} onChange={(e) => setS({ ...s, donasi: { ...s.donasi, waKonfirmasi: e.target.value } })} className={`${inputCls} h-11`} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Nama penerima konfirmasi</span>
            <input value={s.donasi.waNama} onChange={(e) => setS({ ...s, donasi: { ...s.donasi, waNama: e.target.value } })} className={`${inputCls} h-11`} />
          </label>
        </div>
        {s.donasi.bank.map((b, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-3">
            {(['nama', 'nomor', 'atasNama'] as const).map((n) => (
              <input key={n} value={b[n]} onChange={(e) => setS({ ...s, donasi: { ...s.donasi, bank: s.donasi.bank.map((x, j) => (j === i ? { ...x, [n]: e.target.value } : x)) } })} className={`${inputCls} h-10`} placeholder={n === 'nama' ? 'Bank' : n === 'nomor' ? 'No. rekening' : 'Atas nama'} aria-label={n} />
            ))}
          </div>
        ))}
        <Btn tone="gold" disabled={busy} onClick={() => save({ donasi: s.donasi })}>
          <Save className="h-4 w-4" /> Simpan donasi
        </Btn>
      </div>
    </div>
  )
}

// ---------- Absensi (registrasi ulang digital) ----------
type AbsenLog = { id: string; waktu: string; aksi: 'hadir' | 'batal' | 'ditolak'; tipe: 'peserta' | 'panitia' | 'juri'; refId: string; nomor: string; nama: string; via: string; oleh: string; jarak: number | null; akurasi: number | null }
type AbsenSet = { aktif: boolean; buka: string; tutup: string; lat: number; lng: number; radius: number; lokasi: string }
type Hadir = { hadir?: boolean; hadirAt?: string; hadirVia?: string; hadirJarak?: number }
const jamW = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.') : '')
/** ISO → nilai input datetime-local dalam WIB (UTC+7), dan sebaliknya. */
const keLokal = (iso: string) => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(0, 16) : '')
const dariLokal = (v: string) => (v ? `${v}:00+07:00` : '')
const VIA: Record<string, string> = { lokasi: 'Mandiri (lokasi)', panitia: 'Panitia', juri: 'Dinilai juri' }

function AbsensiTab({ d, k }: { d: Data; k: string }) {
  const a = (d.settings as PublicSettings & { absensi: AbsenSet }).absensi
  const [s, setS] = useState({ ...a, buka: keLokal(a.buka), tutup: keLokal(a.tutup) })
  useEffect(() => setS({ ...a, buka: keLokal(a.buka), tutup: keLokal(a.tutup) }), [a.aktif, a.buka, a.tutup, a.lat, a.lng, a.radius, a.lokasi]) // eslint-disable-line react-hooks/exhaustive-deps
  const [busy, setBusy] = useState(false)
  const [grup, setGrup] = useState<'peserta' | 'panitia' | 'juri'>('peserta')
  const [filter, setFilter] = useState<'semua' | 'hadir' | 'belum'>('semua')
  const [q, setQ] = useState('')
  const [lihatLog, setLihatLog] = useState(false)
  const link = absUrl('/absen')
  const log = ((d as Data & { absensi?: AbsenLog[] }).absensi ?? []) as AbsenLog[]
  const juriAktif = d.juri.filter((j) => j.aktif !== false)
  const kat = new Map(d.settings.kategori.map((x) => [x.kode, x.nama]))
  const now = Date.now()
  const status = !a.aktif ? 'Nonaktif' : now < Date.parse(a.buka) ? 'Belum dibuka' : a.tutup && now > Date.parse(a.tutup) ? 'Ditutup' : 'Dibuka'

  const simpan = async (body: Partial<AbsenSet>) => {
    setBusy(true)
    try {
      await api('/api/admin/settings', { method: 'PUT', key: k, body: JSON.stringify({ absensi: body }) })
      toast.success('Pengaturan registrasi tersimpan')
    } catch (x) {
      toast.error((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const pakaiLokasiSaya = () => {
    if (!navigator.geolocation) return toast.error('Browser tidak mendukung lokasi')
    toast.message('Membaca lokasi HP…')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setS((x) => ({ ...x, lat: Number(p.coords.latitude.toFixed(7)), lng: Number(p.coords.longitude.toFixed(7)) }))
        toast.success(`Titik diambil dari HP (akurasi ±${Math.round(p.coords.accuracy)} m). Klik Simpan untuk menerapkan.`)
      },
      (e) => toast.error(e.message || 'Lokasi tidak terbaca'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  }
  const tandai = async (tipe: string, id: string, hadir: boolean, nama: string) => {
    if (!hadir && !window.confirm(`Batalkan kehadiran ${nama}?`)) return
    try {
      await api(`/api/admin/absen/${tipe}/${id}`, { method: 'PUT', key: k, body: JSON.stringify({ hadir }) })
      if (hadir) toast.success(`${nama} ditandai hadir`)
    } catch (x) {
      toast.error((x as Error).message)
    }
  }

  type Baris = { id: string; nama: string; ket: string; nomor?: string } & Hadir
  const semua: Record<typeof grup, Baris[]> = {
    peserta: d.peserta
      .slice()
      .sort((x, y) => x.nomor.localeCompare(y.nomor))
      .map((p) => ({ ...(p as Peserta & Hadir), ket: [kat.get(p.kategori) ?? p.kategori, p.guruNama].filter(Boolean).join(' · ') })),
    panitia: d.panitia.map((p) => ({ ...(p as Anggota & Hadir), ket: [p.jabatan, p.seksi].filter(Boolean).join(' · ') })),
    juri: juriAktif.map((j) => ({ ...(j as Juri & Hadir), ket: j.bidang })),
  }
  const n = (arr: Baris[]) => arr.filter((x) => x.hadir).length
  const nq = q.trim().toLowerCase()
  const rows = semua[grup].filter((x) => (filter === 'semua' ? true : filter === 'hadir' ? x.hadir : !x.hadir) && (!nq || `${x.nomor ?? ''} ${x.nama} ${x.ket}`.toLowerCase().includes(nq)))
  const perKat = d.settings.kategori.map((c) => {
    const ps = d.peserta.filter((p) => p.kategori === c.kode)
    return { ...c, total: ps.length, hadir: ps.filter((p) => p.hadir).length }
  })
  const ditolak = log.filter((l) => l.aksi === 'ditolak').length

  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Peserta hadir', `${n(semua.peserta)} / ${semua.peserta.length}`],
          ['Panitia hadir', `${n(semua.panitia)} / ${semua.panitia.length}`],
          ['Juri hadir', `${n(semua.juri)} / ${semua.juri.length}`],
          ['Status', status],
        ].map(([l, v]) => (
          <div key={l} className={`${panelCls} p-5`}>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{l}</p>
            <p className={`display mt-1 leading-none text-gold-glow ${l === 'Status' ? 'text-[1.6rem]' : 'text-[2.5rem]'}`}>{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className={`${panelCls} grid content-start gap-3 p-5 lg:col-span-4`}>
          <p className="eyebrow">Link registrasi</p>
          <p className="break-all font-display text-lg font-semibold tracking-[0.04em] text-[var(--color-accent)]">{link.replace(/^https?:\/\//, '')}</p>
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(link)}`} alt="Kode QR halaman registrasi ulang" width={200} height={200} className="rounded-lg bg-white p-1" loading="lazy" />
          <p className="text-xs text-[var(--color-text-muted)]">Cetak/tempel kode QR ini di meja registrasi Lantai 3 dan di pintu masuk.</p>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => copy(link, 'Link registrasi tersalin')}>
              <Copy className="h-4 w-4" /> Salin link
            </Btn>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Registrasi ulang Imtihan LCA (Ahad, 20 Des 2026 mulai 06.30 WIB) dilakukan lewat HP di lokasi Kancab LCA 3 Cimahi:\n${link}\n\nBuka link saat sudah tiba, cari nama/nomor peserta, ketuk "Daftar ulang sekarang", lalu izinkan akses lokasi.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              <MessageCircle className="h-4 w-4" /> Bagikan WA
            </a>
            <a href={`/api/admin/absensi.csv?key=${encodeURIComponent(k)}`} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              <Download className="h-4 w-4" /> Ekspor CSV
            </a>
          </div>
          <div className="mt-2 border-t border-[var(--color-border-soft)] pt-4">
            <p className="eyebrow mb-3">Peserta hadir per kategori</p>
            <ul className="grid gap-3">
              {perKat.map((c) => (
                <li key={c.kode}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{c.nama}</span>
                    <span className="text-[var(--color-text-muted)]">
                      {c.hadir} / {c.total}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                    <span className="block h-full bg-[var(--color-success)] transition-all duration-500" style={{ width: `${(c.hadir / Math.max(c.total, 1)) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`${panelCls} lg:col-span-8`}>
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border-soft)] p-4">
            {(['peserta', 'panitia', 'juri'] as const).map((g) => (
              <button key={g} type="button" data-active={grup === g} aria-pressed={grup === g} onClick={() => setGrup(g)} className="chip inline-flex items-center gap-2 capitalize">
                {g} <span className="text-xs opacity-70">{n(semua[g])}/{semua[g].length}</span>
              </button>
            ))}
            <span className="mx-1 h-6 w-px bg-[var(--color-border-soft)]" aria-hidden />
            {(['semua', 'hadir', 'belum'] as const).map((f) => (
              <button key={f} type="button" data-active={filter === f} aria-pressed={filter === f} onClick={() => setFilter(f)} className="chip capitalize">
                {f}
              </button>
            ))}
            <label className="relative ml-auto w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className={`${inputCls} h-10 pl-9`} placeholder="Cari nama/nomor" aria-label="Cari" />
            </label>
          </div>
          <ul className="max-h-[560px] overflow-y-auto">
            {rows.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border-soft)] px-4 py-2.5 last:border-0">
                {x.nomor && <span className="w-[60px] shrink-0 font-display text-sm font-semibold text-[var(--color-accent)]">{x.nomor}</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[var(--color-text-primary)]">{x.nama}</p>
                  <p className="truncate text-xs text-[var(--color-text-muted)]">
                    {x.ket}
                    {x.hadir && (
                      <>
                        {' · '}
                        <span className="text-[var(--color-success)]">
                          {jamW(x.hadirAt) || 'hadir'} {VIA[x.hadirVia ?? ''] ? `· ${VIA[x.hadirVia ?? '']}` : ''}
                          {x.hadirJarak != null ? ` · ${x.hadirJarak} m` : ''}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <button type="button" onClick={() => tandai(grup, x.id, !x.hadir, x.nama)} aria-pressed={!!x.hadir} className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-xs ${x.hadir ? 'border-[oklch(75%_0.15_150_/_0.6)] text-[var(--color-success)]' : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'}`}>
                  {x.hadir ? <UserCheck className="h-3.5 w-3.5" /> : null}
                  {x.hadir ? 'Hadir' : 'Tandai hadir'}
                </button>
              </li>
            ))}
            {!rows.length && <li className="p-8 text-center text-[var(--color-text-muted)]">Tidak ada data.</li>}
          </ul>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className={`${panelCls} grid content-start gap-3 p-5 lg:col-span-7`}>
          <p className="eyebrow">Jam & kunci lokasi</p>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={s.aktif} onChange={(e) => setS({ ...s, aktif: e.target.checked })} className="h-5 w-5 accent-[var(--color-accent)]" />
            <span>Registrasi digital aktif</span>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Dibuka (WIB)</span>
              <input type="datetime-local" value={s.buka} onChange={(e) => setS({ ...s, buka: e.target.value })} className={`${inputCls} h-11`} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Ditutup (WIB)</span>
              <input type="datetime-local" value={s.tutup} onChange={(e) => setS({ ...s, tutup: e.target.value })} className={`${inputCls} h-11`} />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Nama titik lokasi</span>
              <input value={s.lokasi} onChange={(e) => setS({ ...s, lokasi: e.target.value })} className={`${inputCls} h-11`} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Lintang (latitude)</span>
              <input type="number" step="0.0000001" value={s.lat} onChange={(e) => setS({ ...s, lat: Number(e.target.value) })} className={`${inputCls} h-11`} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Bujur (longitude)</span>
              <input type="number" step="0.0000001" value={s.lng} onChange={(e) => setS({ ...s, lng: Number(e.target.value) })} className={`${inputCls} h-11`} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--color-text-secondary)]">Radius (meter)</span>
              <input type="number" min={20} max={2000} value={s.radius} onChange={(e) => setS({ ...s, radius: Number(e.target.value) })} className={`${inputCls} h-11`} />
            </label>
            <div className="flex items-end">
              <a href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--color-accent)] underline">
                Lihat titik di Google Maps
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn tone="gold" disabled={busy} onClick={() => simpan({ aktif: s.aktif, buka: dariLokal(s.buka), tutup: dariLokal(s.tutup), lokasi: s.lokasi, lat: s.lat, lng: s.lng, radius: s.radius })}>
              <Save className="h-4 w-4" /> Simpan
            </Btn>
            <Btn onClick={pakaiLokasiSaya}>
              <Crosshair className="h-4 w-4" /> Pakai lokasi HP saya sebagai titik
            </Btn>
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">Registrasi diterima bila HP berada dalam radius dari titik (toleransi GPS dalam gedung ±50 m). Bila sinyal GPS di Lantai 3 lemah, besarkan radius, atau tandai hadir manual dari daftar di atas.</p>
        </div>

        <div className={`${panelCls} self-start lg:col-span-5`}>
          <button type="button" onClick={() => setLihatLog((v) => !v)} className="flex w-full items-center justify-between p-5 text-left">
            <span className="eyebrow">Riwayat registrasi</span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {log.length} catatan{ditolak ? ` · ${ditolak} ditolak (di luar lokasi)` : ''} · {lihatLog ? 'Sembunyikan' : 'Lihat'}
            </span>
          </button>
          {lihatLog && (
            <ul className="max-h-[420px] overflow-y-auto border-t border-[var(--color-border-soft)] text-sm">
              {log.slice(0, 200).map((l) => (
                <li key={l.id} className="flex gap-3 border-b border-[var(--color-border-soft)] px-5 py-2 last:border-0">
                  <span className="w-11 shrink-0 text-[var(--color-text-muted)]">{jamW(l.waktu)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="text-[var(--color-text-primary)]">{l.nomor ? `${l.nomor} ` : ''}{l.nama}</span>
                    <span className={`block text-xs ${l.aksi === 'hadir' ? 'text-[var(--color-success)]' : l.aksi === 'ditolak' ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-muted)]'}`}>
                      {l.aksi === 'hadir' ? 'Hadir' : l.aksi === 'ditolak' ? 'Ditolak, di luar lokasi' : 'Dibatalkan'} · {VIA[l.via] ?? l.via}
                      {l.oleh ? ` (${l.oleh})` : ''}
                      {l.jarak != null ? ` · ${l.jarak} m` : ''}
                      {l.akurasi != null ? ` · akurasi ±${l.akurasi} m` : ''}
                    </span>
                  </span>
                </li>
              ))}
              {!log.length && <li className="p-6 text-center text-[var(--color-text-muted)]">Belum ada registrasi.</li>}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Panitia() {
  const [key, setKey] = useKey()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Ringkasan')
  const q = useLiveQuery<Data>(key ? '/api/admin/data' : null, key)

  useEffect(() => {
    if (q.error?.status === 401) {
      toast.error('Kunci panitia tidak berlaku')
      setKey('')
    }
  }, [q.error, setKey])

  if (!key) return <Login onKey={setKey} />
  if (q.loading && !q.data) return <div className="mx-auto max-w-[1280px] px-5 pt-32"><Spinner label="Memuat dasbor panitia…" /></div>
  if (!q.data) return <div className="mx-auto max-w-[760px] px-5 pt-36"><Notice tone="error" title="Gagal memuat">{q.error?.message}</Notice></div>
  const d = q.data
  const panitiaLink = absUrl(`/panitia#k=${encodeURIComponent(key)}`)

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-20 pt-24 md:px-8 md:pt-28">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Dasbor panitia · {d.settings.acara.nama}</p>
          <h1 className="display mt-2 text-[clamp(2rem,4vw,3rem)] text-luminous">Panitia Imtihan</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LiveDot online={q.online} />
          <Btn onClick={() => copy(panitiaLink, 'Link panitia tersalin. Bagikan hanya ke sesama panitia.')}>
            <Users className="h-4 w-4" /> Salin link panitia
          </Btn>
          <Btn onClick={() => setKey('')} title="Keluar">
            <LogOut className="h-4 w-4" />
          </Btn>
        </div>
      </div>
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} data-active={tab === t} onClick={() => setTab(t)} className="chip inline-flex items-center gap-2">
            {t}
            {t === 'Absensi' && <span className="text-xs opacity-70">{d.peserta.filter((p) => p.hadir).length}</span>}
            {t === 'Peserta' && <span className="text-xs opacity-70">{d.peserta.length}</span>}
            {t === 'Juri' && <span className="text-xs opacity-70">{d.juri.length}</span>}
            {t === 'Penilaian' && <span className="text-xs opacity-70">{d.nilai.length}</span>}
            {t === 'Guru ngaji' && <span className="text-xs opacity-70">{d.guru.length}</span>}
            {t === 'Santri LCA' && <span className="text-xs opacity-70">{d.santriLca?.length ?? 0}</span>}
          </button>
        ))}
      </div>
      {tab === 'Ringkasan' && <Ringkasan d={d} />}
      {tab === 'Absensi' && <AbsensiTab d={d} k={key} />}
      {tab === 'Peserta' && <PesertaTab d={d} k={key} kat={d.settings.kategori} />}
      {tab === 'Juri' && <JuriTab d={d} k={key} kat={d.settings.kategori} />}
      {tab === 'Penilaian' && <NilaiTab d={d} k={key} />}
      {tab === 'Guru ngaji' && <GuruTab d={d} k={key} />}
      {tab === 'Santri LCA' && <SantriTab d={d} k={key} />}
      {tab === 'Dokumen' && <DokumenTab d={d} k={key} />}
      {tab === 'Susunan panitia' && <PanitiaTab d={d} k={key} />}
      {tab === 'Pengaturan' && <Pengaturan d={d} k={key} />}
      <datalist id="dl-guru">
        {d.guru.map((g) => (
          <option key={g.id} value={g.nama} />
        ))}
      </datalist>
      <datalist id="dl-santri">
        {(d.santriLca ?? []).map((x) => (
          <option key={x.id} value={x.nama}>
            {x.guruNama}
          </option>
        ))}
      </datalist>
      <p className="mt-10 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <Check className="h-3.5 w-3.5" /> Semua perubahan tersimpan di server dan langsung terlihat oleh juri dan peserta.
      </p>
    </section>
  )
}
