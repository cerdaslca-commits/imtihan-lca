import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronRight, Clock, Crosshair, Gavel, Loader2, LocateFixed, MapPin, Navigation, Search, ShieldCheck, UserCheck, Users, X } from 'lucide-react'
import { useLiveQuery } from '@/lib/api'
import { PageHeader, Notice, Spinner, LiveDot, inputCls, panelCls } from '@/components/site/ui'
import { easeOut } from '@/lib/motion'
import { cekLokasi, fmtJarak, jamWib, kirimAbsen, LuarLokasi, sisaWaktu, statusSaatIni, tglJamWib, useJamServer, type AbsenSetting, type AbsenStatus, type CekLokasi, type HasilAbsen, type Posisi } from '@/lib/absen'

type Row = { id: string; nama: string; hadir: boolean; hadirAt: string; hadirVia: string }
type PesertaRow = Row & { nomor: string; jk: string; kategori: string; guru: string }
type PanitiaRow = Row & { jabatan: string; seksi: string }
type JuriRow = Row & { bidang: string }
type Resp = {
  now: string
  status: AbsenStatus
  absensi: AbsenSetting
  acara: { nama: string; tanggalTeks: string; alamat: string; mapsUrl: string }
  kategori: { kode: string; nama: string }[]
  peserta: PesertaRow[]
  panitia: PanitiaRow[]
  juri: JuriRow[]
}
type Pilihan = { tipe: 'peserta' | 'panitia' | 'juri'; id?: string; nama: string; ket: string; nomor?: string; jk?: string; baru?: boolean; jabatan?: string }

const norm = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim()
const cocok = (q: string, ...teks: string[]) => {
  const n = norm(q)
  if (!n) return true
  const h = norm(teks.join(' '))
  return n.split(' ').every((k) => h.includes(k))
}

function Langkah() {
  return (
    <ol className="grid gap-3 text-[0.95rem] text-[var(--color-text-secondary)] sm:grid-cols-3">
      {[
        ['Datang ke lokasi', 'Registrasi hanya bisa di Kancab LCA 3 Cimahi (Lantai 3).'],
        ['Cari nama', 'Ketik nomor peserta atau nama, lalu pilih.'],
        ['Izinkan lokasi', 'Ketuk “Daftar ulang”, lalu izinkan akses lokasi di HP.'],
      ].map(([t, d], i) => (
        <li key={t} className={`${panelCls} flex gap-3 p-4`}>
          <span className="display grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--color-accent)] text-base text-gold-glow">{i + 1}</span>
          <span>
            <span className="block font-semibold text-[var(--color-text-primary)]">{t}</span>
            {d}
          </span>
        </li>
      ))}
    </ol>
  )
}

function CekLokasiBox({ a }: { a: AbsenSetting }) {
  const [busy, setBusy] = useState(false)
  const [r, setR] = useState<(CekLokasi & Posisi) | null>(null)
  const [err, setErr] = useState('')
  const cek = async () => {
    setBusy(true)
    setErr('')
    setR(null)
    try {
      setR(await cekLokasi())
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={`${panelCls} p-5`}>
      <p className="eyebrow flex items-center gap-2">
        <Crosshair className="h-4 w-4" /> Cek lokasi saya
      </p>
      <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
        Pastikan HP bisa membaca lokasi sebelum hari H. Titik registrasi: <strong className="text-[var(--color-text-primary)]">{a.lokasi}</strong>, radius {a.radius} m.
      </p>
      <button type="button" onClick={cek} disabled={busy} className="btn-ghost emerald mt-4 !min-h-[44px]">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />} {busy ? 'Membaca lokasi…' : 'Cek lokasi'}
      </button>
      {r && (
        <p className={`mt-3 text-sm ${r.ok ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`} role="status">
          {r.ok ? `Lokasi terbaca: ±${fmtJarak(r.jarak)} dari ${r.lokasi}. Anda bisa registrasi dari sini.` : r.pesan}
          <span className="block text-xs text-[var(--color-text-muted)]">Akurasi GPS ±{fmtJarak(r.akurasi)}</span>
        </p>
      )}
      {err && (
        <p className="mt-3 text-sm text-[var(--color-error)]" role="alert">
          {err}
        </p>
      )}
    </div>
  )
}

function Berhasil({ h, p, onLagi }: { h: HasilAbsen; p: Pilihan; onLagi: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: easeOut }} className={`${panelCls} relative overflow-hidden p-7 text-center md:p-10`} role="status" aria-live="polite">
      <div aria-hidden className="absolute inset-x-0 -top-24 mx-auto h-48 w-72 rounded-full bg-[oklch(75%_0.15_150_/_0.18)] blur-[70px]" />
      <CheckCircle2 className="relative mx-auto h-16 w-16 text-[var(--color-success)] drop-shadow-[0_0_18px_oklch(75%_0.15_150_/_0.6)]" />
      <p className="relative mt-4 font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-success)]">{h.sudah ? 'Sudah tercatat sebelumnya' : 'Alhamdulillah, tercatat hadir'}</p>
      <h2 className="display relative mt-2 text-[clamp(1.9rem,5vw,2.75rem)] text-luminous">{h.nama}</h2>
      {h.nomor && <p className="display relative mt-1 text-2xl text-gold-glow">{h.nomor}</p>}
      <p className="relative mt-3 text-[var(--color-text-secondary)]">
        Registrasi pukul <strong className="text-[var(--color-text-primary)]">{jamWib(h.waktu)} WIB</strong>
        {h.jarak != null && <> · ±{fmtJarak(h.jarak)} dari titik registrasi</>}
      </p>
      {p.tipe === 'peserta' ? (
        <div className="relative mx-auto mt-6 max-w-[52ch] rounded-xl border border-[var(--color-border-soft)] p-4 text-left text-[0.95rem] text-[var(--color-text-secondary)]">
          <p className="font-semibold text-[var(--color-text-primary)]">Langkah berikutnya</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Duduk tertib di Lantai 3: {p.jk === 'P' ? <strong className="text-[var(--color-text-primary)]">akhwat ke arah utara</strong> : p.jk === 'L' ? <strong className="text-[var(--color-text-primary)]">ikhwan ke arah barat</strong> : 'akhwat ke arah utara, ikhwan ke arah barat'}.</li>
            <li>Ikuti pembukaan, lalu tunggu dipanggil MC sesuai nomor urut.</li>
            <li>Tahfizh maju ke panggung Lantai 3; Tahsin menuju ruang ujian di Lantai 2.</li>
          </ul>
        </div>
      ) : (
        <p className="relative mx-auto mt-5 max-w-[52ch] text-[var(--color-text-secondary)]">Jazakumullahu khairan. Silakan menuju pos tugas masing-masing.</p>
      )}
      <button type="button" onClick={onLagi} className="btn-ghost relative mt-7 !min-h-[48px]">
        <UserCheck className="h-4 w-4" /> Daftarkan orang lain
      </button>
    </motion.div>
  )
}

function Konfirmasi({ p, onBatal, onSelesai }: { p: Pilihan; onBatal: () => void; onSelesai: (h: HasilAbsen) => void }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<{ msg: string; luar: boolean } | null>(null)
  const kirim = async () => {
    setBusy(true)
    setErr(null)
    try {
      const h = await kirimAbsen(p.baru ? { tipe: 'panitia', nama: p.nama, jabatan: p.jabatan } : { tipe: p.tipe, id: p.id })
      onSelesai(h)
    } catch (e) {
      setErr({ msg: (e as Error).message, luar: e instanceof LuarLokasi })
    } finally {
      setBusy(false)
    }
  }
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: easeOut }} className={`${panelCls} p-6 md:p-8`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{p.tipe === 'peserta' ? 'Peserta' : p.tipe === 'juri' ? 'Dewan juri' : 'Panitia'}</p>
          <h2 className="display mt-2 text-[clamp(1.75rem,4.5vw,2.5rem)] text-luminous">{p.nama}</h2>
          <p className="mt-1 text-[var(--color-text-secondary)]">
            {p.nomor && <span className="mr-2 font-display font-semibold tracking-[0.08em] text-[var(--color-accent)]">{p.nomor}</span>}
            {p.ket}
          </p>
        </div>
        <button type="button" onClick={onBatal} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]" aria-label="Ganti nama">
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-5 flex gap-2 text-sm text-[var(--color-text-muted)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--color-primary)]" /> Lokasi HP hanya dipakai untuk memastikan Anda berada di Kancab LCA 3 Cimahi. Titik koordinat tidak disimpan, hanya jaraknya.
      </p>
      <button type="button" onClick={kirim} disabled={busy} className="btn-ghost mt-6 w-full justify-center !min-h-[56px] !text-lg">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <MapPin className="h-5 w-5" />} {busy ? 'Membaca lokasi…' : 'Daftar ulang sekarang'}
      </button>
      {err && (
        <div className="mt-4">
          <Notice tone={err.luar ? 'warn' : 'error'} title={err.luar ? 'Belum di lokasi' : 'Belum berhasil'}>
            {err.msg}
            <span className="mt-1 block text-sm">Masih gagal? Datangi meja resepsionis di Lantai 3; panitia akan mencatat kehadiran secara manual.</span>
          </Notice>
        </div>
      )}
    </motion.div>
  )
}

function DaftarPilih<T extends Row>({ rows, render, onPick, kosong }: { rows: T[]; render: (r: T) => { judul: string; ket: string; nomor?: string }; onPick: (r: T) => void; kosong: string }) {
  if (!rows.length) return <p className="px-4 py-8 text-center text-[var(--color-text-muted)]">{kosong}</p>
  return (
    <ul className="divide-y divide-[var(--color-border-soft)]">
      {rows.map((r) => {
        const v = render(r)
        return (
          <li key={r.id}>
            <button type="button" onClick={() => onPick(r)} className="flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[oklch(80%_0.15_162_/_0.06)] focus-visible:bg-[oklch(80%_0.15_162_/_0.08)] focus-visible:outline-none">
              {v.nomor && <span className="w-[64px] shrink-0 font-display text-sm font-semibold tracking-[0.06em] text-[var(--color-accent)]">{v.nomor}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[var(--color-text-primary)]">{v.judul}</span>
                <span className="block truncate text-sm text-[var(--color-text-muted)]">{v.ket}</span>
              </span>
              {r.hadir ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[oklch(75%_0.15_150_/_0.5)] px-2.5 py-0.5 text-xs text-[var(--color-success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {jamWib(r.hadirAt) || 'Hadir'}
                </span>
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default function Absen() {
  const q = useLiveQuery<Resp>('/api/absen')
  const d = q.data
  const now = useJamServer(d?.now)
  const [mode, setMode] = useState<'peserta' | 'panitia'>('peserta')
  const [cari, setCari] = useState('')
  const [pilih, setPilih] = useState<Pilihan | null>(null)
  const [hasil, setHasil] = useState<HasilAbsen | null>(null)
  const [baru, setBaru] = useState({ nama: '', jabatan: '' })

  const katNama = useMemo(() => new Map((d?.kategori ?? []).map((k) => [k.kode, k.nama])), [d?.kategori])
  const pesertaCocok = useMemo(() => (d && cari.trim().length >= 2 ? d.peserta.filter((p) => cocok(cari, p.nomor, p.nama, p.guru)).slice(0, 12) : []), [d, cari])
  const panitiaCocok = useMemo(() => (d ? d.panitia.filter((p) => cocok(cari, p.nama, p.jabatan, p.seksi)) : []), [d, cari])
  const juriCocok = useMemo(() => (d ? d.juri.filter((p) => cocok(cari, p.nama, p.bidang)) : []), [d, cari])

  if (q.loading && !d) return <div className="mx-auto max-w-[1280px] px-5 pt-32"><Spinner label="Memuat registrasi…" /></div>
  if (!d) return <div className="mx-auto max-w-[760px] px-5 pt-36"><Notice tone="error" title="Gagal memuat">{q.error?.message}</Notice></div>

  const a = d.absensi
  const st = statusSaatIni(a, d.status, now)
  const hadirP = d.peserta.filter((p) => p.hadir).length
  const hadirS = d.panitia.filter((p) => p.hadir).length + d.juri.filter((p) => p.hadir).length
  const reset = () => {
    setPilih(null)
    setHasil(null)
    setCari('')
    setBaru({ nama: '', jabatan: '' })
  }

  return (
    <>
      <PageHeader eyebrow={`Registrasi ulang · ${d.acara.nama}`} title="Daftar ulang digital" lead={`${d.acara.tanggalTeks}, mulai pukul ${jamWib(a.buka)} WIB. Hanya bisa diisi di lokasi: ${a.lokasi}.`}>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <LiveDot online={q.online} />
          {d.acara.mapsUrl && (
            <a href={d.acara.mapsUrl} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-2">
              <Navigation className="h-3.5 w-3.5" /> Petunjuk arah
            </a>
          )}
        </div>
      </PageHeader>

      <section className="mx-auto grid max-w-[1100px] gap-6 px-5 py-10 md:px-8 md:py-14">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className={`${panelCls} p-5`}>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Peserta hadir</p>
            <p className="display mt-1 text-[2.5rem] leading-none text-gold-glow">
              {hadirP}
              <span className="text-xl text-[var(--color-text-muted)]"> / {d.peserta.length}</span>
            </p>
          </div>
          <div className={`${panelCls} p-5`}>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Panitia & juri hadir</p>
            <p className="display mt-1 text-[2.5rem] leading-none text-gold-glow">
              {hadirS}
              <span className="text-xl text-[var(--color-text-muted)]"> / {d.panitia.length + d.juri.length}</span>
            </p>
          </div>
          <div className={`${panelCls} col-span-2 p-5 sm:col-span-1`}>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Status</p>
            <p className={`mt-2 flex items-center gap-2 font-display text-lg font-bold uppercase tracking-[0.06em] ${st === 'buka' ? 'text-[var(--color-success)]' : st === 'belum' ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-muted)]'}`}>
              <Clock className="h-5 w-5" /> {st === 'buka' ? 'Dibuka' : st === 'belum' ? 'Belum dibuka' : st === 'tutup' ? 'Ditutup' : 'Nonaktif'}
            </p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{st === 'belum' ? `Dibuka dalam ${sisaWaktu(Date.parse(a.buka) - now)}` : st === 'buka' ? (a.tutup ? `Sampai pukul ${jamWib(a.tutup)} WIB` : 'Silakan registrasi') : 'Hubungi panitia di lokasi'}</p>
          </div>
        </div>

        {st === 'belum' && (
          <>
            <Notice tone="info" title={`Registrasi dibuka ${tglJamWib(a.buka)}`}>
              Halaman ini otomatis terbuka tepat pada waktunya. Simpan alamat <strong>imtihan.cerdaslca.or.id/absen</strong> dan buka kembali saat tiba di {a.lokasi}.
            </Notice>
            <Langkah />
            <CekLokasiBox a={a} />
          </>
        )}
        {st === 'tutup' && <Notice tone="warn" title="Registrasi ulang digital sudah ditutup">Bila belum tercatat, silakan hubungi panitia di meja resepsionis.</Notice>}
        {st === 'nonaktif' && <Notice tone="warn" title="Registrasi digital dinonaktifkan panitia">Silakan registrasi ulang langsung di meja resepsionis Lantai 3.</Notice>}

        {st === 'buka' && (
          <AnimatePresence mode="wait">
            {hasil && pilih ? (
              <Berhasil key="ok" h={hasil} p={pilih} onLagi={reset} />
            ) : pilih ? (
              <Konfirmasi key="konf" p={pilih} onBatal={() => setPilih(null)} onSelesai={setHasil} />
            ) : (
              <motion.div key="cari" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4">
                <div role="tablist" className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['peserta', 'Peserta', Users],
                      ['panitia', 'Panitia & juri', Gavel],
                    ] as const
                  ).map(([m, l, Icon]) => (
                    <button key={m} role="tab" aria-selected={mode === m} data-active={mode === m} onClick={() => (setMode(m), setCari(''))} className="chip inline-flex min-h-[48px] items-center justify-center gap-2 !text-base">
                      <Icon className="h-4 w-4" /> {l}
                    </button>
                  ))}
                </div>
                <div className={panelCls}>
                  <div className="border-b border-[var(--color-border-soft)] p-4">
                    <label className="relative block">
                      <span className="sr-only">{mode === 'peserta' ? 'Cari nomor peserta atau nama' : 'Cari nama panitia atau juri'}</span>
                      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                      <input value={cari} onChange={(e) => setCari(e.target.value)} className={`${inputCls} pl-11`} placeholder={mode === 'peserta' ? 'Ketik nomor peserta (mis. TS-012) atau nama' : 'Ketik nama Anda'} autoComplete="off" enterKeyHint="search" />
                    </label>
                  </div>
                  {mode === 'peserta' ? (
                    cari.trim().length < 2 ? (
                      <p className="px-4 py-8 text-center text-[var(--color-text-muted)]">Ketik minimal 2 huruf nama atau nomor peserta.</p>
                    ) : (
                      <DaftarPilih
                        rows={pesertaCocok}
                        kosong="Nama tidak ditemukan. Periksa ejaan, atau datangi meja resepsionis."
                        render={(p) => ({ nomor: p.nomor, judul: p.nama, ket: [katNama.get(p.kategori) ?? p.kategori, p.guru && `Guru: ${p.guru}`].filter(Boolean).join(' · ') })}
                        onPick={(p) => setPilih({ tipe: 'peserta', id: p.id, nama: p.nama, nomor: p.nomor, jk: p.jk, ket: [katNama.get(p.kategori) ?? p.kategori, p.guru && `Guru: ${p.guru}`].filter(Boolean).join(' · ') })}
                      />
                    )
                  ) : (
                    <div>
                      <p className="eyebrow px-4 pt-4">Panitia</p>
                      <DaftarPilih rows={panitiaCocok} kosong="Tidak ada nama yang cocok." render={(p) => ({ judul: p.nama, ket: [p.jabatan, p.seksi].filter(Boolean).join(' · ') })} onPick={(p) => setPilih({ tipe: 'panitia', id: p.id, nama: p.nama, ket: [p.jabatan, p.seksi].filter(Boolean).join(' · ') })} />
                      <p className="eyebrow border-t border-[var(--color-border-soft)] px-4 pt-4">Dewan juri</p>
                      <DaftarPilih rows={juriCocok} kosong="Tidak ada nama yang cocok." render={(p) => ({ judul: p.nama, ket: p.bidang })} onPick={(p) => setPilih({ tipe: 'juri', id: p.id, nama: p.nama, ket: p.bidang || 'Dewan juri' })} />
                      <form
                        className="grid gap-2 border-t border-[var(--color-border-soft)] p-4 sm:grid-cols-[1fr_200px_auto]"
                        onSubmit={(e) => {
                          e.preventDefault()
                          if (baru.nama.trim().length >= 3) setPilih({ tipe: 'panitia', baru: true, nama: baru.nama.trim(), jabatan: baru.jabatan.trim(), ket: baru.jabatan.trim() || 'Panitia' })
                        }}
                      >
                        <p className="text-sm text-[var(--color-text-muted)] sm:col-span-3">Nama Anda belum ada di daftar? Tulis di sini:</p>
                        <input value={baru.nama} onChange={(e) => setBaru({ ...baru, nama: e.target.value })} className={`${inputCls} h-11`} placeholder="Nama lengkap" aria-label="Nama lengkap" minLength={3} required />
                        <input value={baru.jabatan} onChange={(e) => setBaru({ ...baru, jabatan: e.target.value })} className={`${inputCls} h-11`} placeholder="Tugas (mis. Konsumsi)" aria-label="Tugas" />
                        <button type="submit" className="btn-ghost emerald !min-h-[44px]">
                          Lanjut <ChevronRight className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
                <p className="text-center text-sm text-[var(--color-text-muted)]">Satu HP boleh dipakai untuk mendaftarkan beberapa orang (misalnya orang tua untuk anak-anaknya).</p>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {st === 'buka' && !pilih && <CekLokasiBox a={a} />}
      </section>
    </>
  )
}
