import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowRight, CalendarDays, Camera, ChevronDown, Check, CheckCircle2, Copy, ExternalLink, Link2, Loader2, MapPin, MessageCircle, Search, Share2, X } from 'lucide-react'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { daftarSchema, cekSchema, KECAMATAN, type DaftarInput, type DaftarData, type CekData } from '@/schemas/daftar'
import { api, absUrl, compressImage, useConfig, waLink, waShare, type Kategori } from '@/lib/api'
import { Link, navigate } from '@/lib/router'
import { easeOut, fadeUp, staggerContainer } from '@/lib/motion'
import { PageHeader, Notice, inputCls, panelCls } from '@/components/site/ui'
import { GlowText } from '@/components/site/Glow'
import { SosialIcon } from '@/components/site/Brand'
import { CariSantri, type SantriLca } from '@/components/site/CariSantri'
import { sosialOf } from '@/data/sosial'

type Hasil = { nomor: string; token: string; nama: string; kategori: string; sudahAda?: boolean }

export function rememberPeserta(h: { token: string; nomor: string; nama: string }) {
  try {
    const list: { token: string; nomor: string; nama: string }[] = JSON.parse(localStorage.getItem('imtihan:peserta') || '[]')
    const next = [h, ...list.filter((x) => x.token !== h.token)].slice(0, 6)
    localStorage.setItem('imtihan:peserta', JSON.stringify(next))
  } catch {
    /* abaikan */
  }
}

const defaults: DaftarInput = {
  nama: '',
  jk: undefined as unknown as 'L',
  tglLahir: '',
  kategori: '',
  butuhSekolah: false,
  umum: false,
  sekolah: '',
  majelis: '',
  guruId: '',
  guruNama: '',
  kecamatan: '',
  kecamatanLain: '',
  alamat: '',
  hp: '',
  wali: '',
  materi: '',
  videoLink: '',
  videoViaWa: false,
  youtube: false,
  instagram: false,
  tiktok: false,
  izinPublikasi: true,
  setuju: false,
}

function Sukses({ h, kategori, hp, onLagi }: { h: Hasil; kategori?: Kategori; hp: string; onLagi: () => void }) {
  const link = absUrl(`/kartu/${h.token}`)
  const [copied, setCopied] = useState(false)
  const pesan = `Assalamu'alaikum. Bukti pendaftaran Imtihan LCA\n\nNama: ${h.nama}\nNomor peserta: ${h.nomor}\nKategori: ${kategori?.nama ?? h.kategori}\n\nKartu peserta & nilai langsung:\n${link}`
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easeOut }} className={`${panelCls} relative overflow-hidden p-6 md:p-10`} role="status">
      <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[oklch(86%_0.14_88_/_0.16)] blur-[90px]" />
      <CheckCircle2 className="h-12 w-12 text-[var(--color-success)] drop-shadow-[0_0_16px_oklch(75%_0.15_150_/_0.6)]" />
      <p className="eyebrow mt-6">{h.sudahAda ? 'Anda sudah terdaftar sebelumnya' : 'Pendaftaran berhasil'}</p>
      <h2 className="display mt-2 text-[clamp(2rem,5vw,3rem)] text-luminous">{h.nama}</h2>
      <div className="mt-6 flex flex-wrap items-end gap-8">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Nomor peserta</p>
          <p className="display mt-1 text-[clamp(3rem,10vw,5rem)] leading-none text-gold-glow">{h.nomor}</p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Kategori</p>
          <p className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.06em]">{kategori?.nama ?? h.kategori}</p>
        </div>
      </div>
      <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-[oklch(10%_0.014_168_/_0.6)] p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
          <Link2 className="h-4 w-4 text-[var(--color-accent)]" /> Link pribadi peserta. Simpan baik-baik: nilai Anda muncul di sini secara langsung.
        </p>
        <p className="mt-2 break-all font-mono text-[0.9rem] text-[var(--color-text-primary)]">{link}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/kartu/${h.token}`} className="btn-ghost">
          Buka kartu peserta <ArrowRight className="h-4 w-4" />
        </Link>
        <a href={waLink(hp, pesan)} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald">
          <MessageCircle className="h-4 w-4" /> Kirim ke WhatsApp saya
        </a>
        <button
          type="button"
          className="btn-ghost emerald"
          onClick={async () => {
            await navigator.clipboard?.writeText(link).catch(() => {})
            setCopied(true)
            toast.success('Link peserta tersalin')
            setTimeout(() => setCopied(false), 2000)
          }}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Tersalin' : 'Salin link'}
        </button>
      </div>
      <button type="button" onClick={onLagi} className="mt-8 text-sm text-[var(--color-text-secondary)] underline decoration-[var(--color-border)] underline-offset-4 hover:text-[var(--color-accent)]">
        Daftarkan peserta lain
      </button>
    </motion.div>
  )
}

function CekLink() {
  const form = useForm<CekData>({ resolver: zodResolver(cekSchema), defaultValues: { nomor: '', hp: '' }, mode: 'onBlur' })
  const onSubmit = async (d: CekData) => {
    try {
      const r = await api<{ token: string; nomor: string; nama: string }>('/api/cek', { method: 'POST', body: JSON.stringify(d) })
      rememberPeserta(r)
      toast.success(`Ditemukan: ${r.nama}`)
      navigate(`/kartu/${r.token}`)
    } catch (e) {
      form.setError('root', { message: (e as Error).message })
    }
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="nomor"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[var(--color-text-secondary)]">Nomor peserta</FormLabel>
                <FormControl>
                  <input {...field} className={inputCls} placeholder="TS-001" autoCapitalize="characters" disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="hp"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[var(--color-text-secondary)]">4 angka akhir WA</FormLabel>
                <FormControl>
                  <input {...field} className={inputCls} placeholder="7890" inputMode="numeric" maxLength={4} disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {form.formState.errors.root && <p className="text-sm text-[var(--color-error)]">{form.formState.errors.root.message}</p>}
        <button type="submit" disabled={form.formState.isSubmitting} className="btn-ghost emerald justify-center">
          {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Cari link saya
        </button>
      </form>
    </Form>
  )
}

export default function Daftar() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const [hasil, setHasil] = useState<Hasil | null>(null)
  const [hpTerdaftar, setHpTerdaftar] = useState('')
  const form = useForm<DaftarInput, unknown, DaftarData>({ resolver: zodResolver(daftarSchema), defaultValues: defaults, mode: 'onBlur' })
  const kategori = form.watch('kategori')
  const kecamatan = form.watch('kecamatan')
  const guruId = form.watch('guruId')
  const viaWa = form.watch('videoViaWa')
  const kat = s?.kategori.find((k) => k.kode === kategori)
  const submitting = form.formState.isSubmitting
  const [foto, setFoto] = useState('')
  const [lca, setLca] = useState<SantriLca | null>(null)
  const sosial = s?.sosial

  useEffect(() => {
    form.setValue('butuhSekolah', !!kat?.butuhSekolah)
    form.setValue('umum', !!kat?.umum)
  }, [kat, form])

  const onSubmit = async (d: DaftarData) => {
    try {
      const body = {
        ...d,
        kecamatan: d.kecamatan === 'Lainnya' ? d.kecamatanLain : d.kecamatan,
        guruId: d.guruId === '__lain' ? '' : d.guruId,
        guruNama: d.guruId && d.guruId !== '__lain' ? '' : d.guruNama,
        sosial: { youtube: d.youtube, instagram: d.instagram, tiktok: d.tiktok },
        foto: foto || undefined,
        santriLcaId: lca && lca.nama === d.nama ? lca.id : undefined,
      }
      const r = await api<Hasil>('/api/daftar', { method: 'POST', body: JSON.stringify(body) })
      rememberPeserta(r)
      setHpTerdaftar(d.hp)
      setFoto('')
      setLca(null)
      setHasil(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      toast.error('Pendaftaran belum terkirim', { description: (e as Error).message, action: { label: 'Coba lagi', onClick: () => form.handleSubmit(onSubmit)() } })
    }
  }

  const shareText = `Pendaftaran ${s?.acara.nama ?? 'Imtihan LCA'} sudah dibuka. Daftar di sini:\n${absUrl('/daftar')}`

  return (
    <>
      <PageHeader eyebrow={`Pendaftaran peserta · ${s?.acara.nama ?? 'Imtihan'}`} title="Daftar Imtihan" lead="Isi formulir sekali, langsung dapat nomor peserta dan link pribadi. Lewat link itu, nilai ujian dari para juri muncul otomatis.">
        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border-soft)] bg-[var(--color-border-soft)]">
          <div className="bg-[oklch(14%_0.018_166_/_0.9)] p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Waktu
            </p>
            <p className="mt-1 font-display text-lg font-semibold uppercase tracking-[0.05em]">{s?.acara.tanggalTeks ?? '—'}</p>
          </div>
          <div className="bg-[oklch(14%_0.018_166_/_0.9)] p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Tempat
            </p>
            <p className="mt-1 font-display text-lg font-semibold uppercase tracking-[0.05em]">{s?.acara.tempat ?? '—'}</p>
          </div>
        </div>
      </PageHeader>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {hasil ? (
            <Sukses
              h={hasil}
              kategori={s?.kategori.find((k) => k.kode === hasil.kategori)}
              hp={hpTerdaftar}
              onLagi={() => {
                setHasil(null)
                form.reset(defaults)
                setLca(null)
              }}
            />
          ) : s && !s.pendaftaranDibuka ? (
            <Notice tone="warn" title="Pendaftaran sedang ditutup">
              Panitia belum membuka atau sudah menutup pendaftaran. Hubungi guru ngaji Anda untuk informasi selanjutnya.
            </Notice>
          ) : (
            <Form {...form}>
              <motion.form variants={staggerContainer} initial="hidden" animate="show" onSubmit={form.handleSubmit(onSubmit)} className={`${panelCls} grid gap-8 p-5 md:p-8`} noValidate aria-label="Formulir pendaftaran peserta">
                <motion.fieldset variants={fadeUp} className="grid gap-4" disabled={submitting}>
                  <legend className="mb-4 font-display text-lg font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">1 · Kategori ujian</legend>
                  <FormField
                    control={form.control}
                    name="kategori"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">Kategori</FormLabel>
                        <FormControl>
                          <div role="radiogroup" aria-label="Kategori ujian" className="grid gap-3 sm:grid-cols-3">
                            {(s?.kategori ?? []).map((k) => {
                              const on = field.value === k.kode
                              return (
                                <button
                                  key={k.kode}
                                  type="button"
                                  role="radio"
                                  aria-checked={on}
                                  onClick={() => field.onChange(k.kode)}
                                  onBlur={field.onBlur}
                                  className={`lumen-card p-4 text-left transition-[border-color,box-shadow] ${on ? '!border-[var(--color-accent)] shadow-[0_0_30px_-10px_var(--glow-gold)]' : ''}`}
                                >
                                  <span className="flex items-center justify-between">
                                    <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{k.kode}</span>
                                    <span className={`grid h-5 w-5 place-items-center rounded-full border ${on ? 'border-[var(--color-accent)] bg-[var(--color-accent)]' : 'border-[var(--color-border)]'}`}>{on && <Check className="h-3 w-3 text-[var(--color-on-accent)]" />}</span>
                                  </span>
                                  <span className="mt-2 block font-display text-lg font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{k.nama}</span>
                                  <span className="mt-1 block text-sm leading-snug text-[var(--color-text-muted)]">{k.deskripsi}</span>
                                </button>
                              )
                            })}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.fieldset>

                <motion.fieldset variants={fadeUp} className="grid gap-5" disabled={submitting}>
                  <legend className="mb-4 font-display text-lg font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">2 · Data diri</legend>
                  <FormField
                    control={form.control}
                    name="nama"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nama lengkap santri</FormLabel>
                        <FormControl>
                          <CariSantri
                            name={field.name}
                            value={field.value ?? ''}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            picked={lca}
                            disabled={submitting}
                            onPick={(x) => {
                              setLca(x)
                              if (x?.guruId) form.setValue('guruId', x.guruId, { shouldValidate: true })
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-[var(--color-text-muted)]">
                          {lca ? (
                            <span className="text-[var(--color-success)]">Terdata di LCA Online sebagai santri {lca.guruNama}. Guru ngaji sudah terisi otomatis.</span>
                          ) : (
                            'Ketik minimal 2 huruf lalu pilih nama dari data santri LCA Online. Tulis sesuai yang akan dicetak di sertifikat.'
                          )}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="jk"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jenis kelamin</FormLabel>
                          <FormControl>
                            <div role="radiogroup" aria-label="Jenis kelamin" className="grid grid-cols-2 gap-2">
                              {(
                                [
                                  ['L', 'Laki-laki'],
                                  ['P', 'Perempuan'],
                                ] as const
                              ).map(([v, l]) => (
                                <button key={v} type="button" role="radio" aria-checked={field.value === v} onClick={() => field.onChange(v)} onBlur={field.onBlur} data-active={field.value === v} className="chip !min-h-[48px] !normal-case !tracking-normal !text-[1rem]">
                                  {l}
                                </button>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tglLahir"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Tanggal lahir <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>
                          </FormLabel>
                          <FormControl>
                            <input {...field} type="date" className={`${inputCls} [color-scheme:dark]`} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {kat?.butuhSekolah && (
                    <FormField
                      control={form.control}
                      name="sekolah"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama sekolah</FormLabel>
                          <FormControl>
                            <input {...field} className={inputCls} placeholder="Contoh: SDN 1 Cimahi" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="hp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nomor WhatsApp</FormLabel>
                          <FormControl>
                            <input {...field} type="tel" inputMode="tel" className={inputCls} placeholder="0812 3456 7890" autoComplete="tel" />
                          </FormControl>
                          <FormDescription className="text-[var(--color-text-muted)]">Milik peserta atau orang tua. Dipakai untuk mencari link bila lupa.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="wali"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Nama orang tua/wali <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>
                          </FormLabel>
                          <FormControl>
                            <input {...field} className={inputCls} placeholder="Untuk peserta anak-anak" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </motion.fieldset>

                <motion.fieldset variants={fadeUp} className="grid gap-5" disabled={submitting}>
                  <legend className="mb-4 font-display text-lg font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">3 · Guru ngaji & majelis</legend>
                  {kat?.umum && <p className="-mt-2 text-sm text-[var(--color-text-muted)]">Kategori {kat.nama} terbuka untuk umum. Guru dan majelis boleh dikosongkan bila bukan santri LCA.</p>}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="guruId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Santri dari guru ngaji</FormLabel>
                          <div className="relative">
                            <FormControl>
                              <select {...field} className={`${inputCls} appearance-none pr-10`}>
                                <option value="">{kat?.umum ? 'Peserta umum / tidak ada' : 'Pilih guru ngaji'}</option>
                                {(cfg?.guru ?? []).map((g) => (
                                  <option key={g.id} value={g.id}>
                                    {g.nama}
                                    {g.kantor ? ` · ${g.kantor}` : ''}
                                  </option>
                                ))}
                                <option value="__lain">Guru lain (tulis nama)…</option>
                              </select>
                            </FormControl>
                            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-accent)]" />
                          </div>
                          <FormDescription className="text-[var(--color-text-muted)]">Daftar guru ngaji LCA. Panitia memeriksa rujukan ini.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {guruId === '__lain' ? (
                      <FormField
                        control={form.control}
                        name="guruNama"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nama guru ngaji</FormLabel>
                            <FormControl>
                              <input {...field} className={inputCls} placeholder="Tulis nama guru ngaji" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <FormField
                        control={form.control}
                        name="majelis"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Majelis / kelompok ngaji {kat?.umum && <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>}
                            </FormLabel>
                            <FormControl>
                              <input {...field} className={inputCls} placeholder="Contoh: Majelis Al-Ikhlas RW 05" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                  {guruId === '__lain' && (
                    <FormField
                      control={form.control}
                      name="majelis"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Majelis / kelompok ngaji {kat?.umum && <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>}
                          </FormLabel>
                          <FormControl>
                            <input {...field} className={inputCls} placeholder="Contoh: Majelis Al-Ikhlas RW 05" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="kecamatan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kecamatan</FormLabel>
                          <div className="relative">
                            <FormControl>
                              <select {...field} className={`${inputCls} appearance-none pr-10`}>
                                <option value="">Pilih kecamatan</option>
                                {KECAMATAN.map((k) => (
                                  <option key={k} value={k}>
                                    {k === 'Lainnya' ? 'Lainnya…' : `Kec. ${k}`}
                                  </option>
                                ))}
                              </select>
                            </FormControl>
                            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-accent)]" />
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {kecamatan === 'Lainnya' ? (
                      <FormField
                        control={form.control}
                        name="kecamatanLain"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nama kecamatan</FormLabel>
                            <FormControl>
                              <input {...field} className={inputCls} placeholder="Tulis kecamatan" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <FormField
                        control={form.control}
                        name="alamat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Desa / alamat singkat <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>
                            </FormLabel>
                            <FormControl>
                              <input {...field} className={inputCls} placeholder="Desa, RT/RW" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                  <FormField
                    control={form.control}
                    name="materi"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {kat?.jenis === 'tahfiz' ? 'Hafalan yang diujikan' : 'Bacaan yang disiapkan'} <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>
                        </FormLabel>
                        <FormControl>
                          <input {...field} className={inputCls} placeholder={kat?.jenis === 'tahfiz' ? 'Contoh: Juz 30' : 'Contoh: Iqra 6 / Al-Qur’an juz 1'} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.fieldset>

                <motion.fieldset variants={fadeUp} className="grid gap-5" disabled={submitting}>
                  <legend className="mb-4 font-display text-lg font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">4 · Syarat peserta</legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(
                      [
                        ['youtube', 'Subscribe YouTube', sosial?.youtube],
                        ['instagram', 'Follow Instagram', sosial?.instagram],
                        ['tiktok', 'Follow TikTok', sosial?.tiktok],
                      ] as const
                    ).map(([name, label, url]) => (
                      <FormField
                        key={name}
                        control={form.control}
                        name={name}
                        render={({ field }) => (
                          <FormItem className="rounded-xl border border-[var(--color-border)] p-3">
                            <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-accent)] hover:underline">
                              {sosialOf(name) && (
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: sosialOf(name)!.bg, color: sosialOf(name)!.ink ?? '#fff' }}>
                                  <SosialIcon s={sosialOf(name)!} className="h-3.5 w-3.5" />
                                </span>
                              )}
                              <span className="flex-1">{label} LCA</span> <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                              <FormControl>
                                <input type="checkbox" checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} className="h-5 w-5 accent-[oklch(86%_0.14_88)]" />
                              </FormControl>
                              Sudah
                            </label>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormField
                    control={form.control}
                    name="videoLink"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Link video membaca Surat Maryam ayat 1–5</FormLabel>
                        <FormControl>
                          <input {...field} type="url" inputMode="url" className={inputCls} placeholder="https://youtube.com/… atau link Google Drive" disabled={submitting || viaWa} />
                        </FormControl>
                        <FormDescription className="text-[var(--color-text-muted)]">Unggah video ke YouTube/Drive/TikTok lalu tempel link-nya di sini.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="videoViaWa"
                    render={({ field }) => (
                      <FormItem>
                        <label className="flex cursor-pointer items-start gap-3">
                          <FormControl>
                            <input type="checkbox" checked={field.value} onChange={(e) => (field.onChange(e.target.checked), form.trigger('videoLink'))} className="mt-1 h-5 w-5 shrink-0 accent-[oklch(86%_0.14_88)]" />
                          </FormControl>
                          <span className="text-[var(--color-text-secondary)]">
                            Video saya kirim lewat WhatsApp panitia
                            {s && (
                              <>
                                {' '}
                                (
                                <a href={waLink(s.acara.kontakHp, `Assalamu'alaikum ${s.acara.kontakNama}, saya mengirim video Surat Maryam 1–5 untuk pendaftaran ${s.acara.nama}. Nama santri: ${form.getValues('nama')}`)} target="_blank" rel="noopener noreferrer" className="text-[var(--color-accent)] underline">
                                  {s.acara.kontakNama} · {s.acara.kontakHp}
                                </a>
                                )
                              </>
                            )}
                          </span>
                        </label>
                      </FormItem>
                    )}
                  />
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[var(--color-border)] p-4">
                    {foto ? (
                      <span className="relative">
                        <img src={foto} alt="Pratinjau foto santri" className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--color-accent)]" />
                        <button type="button" aria-label="Hapus foto" onClick={() => setFoto('')} className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-primary)]">
                          <X className="h-4 w-4" />
                        </button>
                      </span>
                    ) : (
                      <span className="grid h-20 w-20 place-items-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-muted)]">
                        <Camera className="h-7 w-7" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[var(--color-text-primary)]">
                        Foto santri <span className="font-normal text-[var(--color-text-muted)]">(opsional)</span>
                      </p>
                      <p className="text-sm text-[var(--color-text-muted)]">Tampil di kartu peserta dan profil santri.</p>
                      <label className="btn-ghost emerald mt-2 !min-h-[40px] cursor-pointer !px-4 text-sm">
                        <Camera className="h-4 w-4" /> {foto ? 'Ganti foto' : 'Pilih foto'}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={async (e) => {
                            const f = e.target.files?.[0]
                            e.target.value = ''
                            if (!f) return
                            try {
                              setFoto(await compressImage(f, 720))
                            } catch {
                              toast.error('Foto tidak dapat dibaca. Coba foto lain.')
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <FormField
                    control={form.control}
                    name="izinPublikasi"
                    render={({ field }) => (
                      <FormItem>
                        <label className="flex cursor-pointer items-start gap-3">
                          <FormControl>
                            <input type="checkbox" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[oklch(86%_0.14_88)]" />
                          </FormControl>
                          <span className="text-sm text-[var(--color-text-secondary)]">Izinkan foto dan nama santri tampil di halaman profil santri dan pengumuman juara.</span>
                        </label>
                      </FormItem>
                    )}
                  />
                </motion.fieldset>

                <motion.div variants={fadeUp} className="grid gap-5 border-t border-[var(--color-border-soft)] pt-6">
                  <FormField
                    control={form.control}
                    name="setuju"
                    render={({ field }) => (
                      <FormItem>
                        <label className="flex cursor-pointer items-start gap-3">
                          <FormControl>
                            <input type="checkbox" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} disabled={submitting} className="mt-1 h-5 w-5 shrink-0 accent-[oklch(86%_0.14_88)]" />
                          </FormControl>
                          <FormLabel className="cursor-pointer font-normal leading-relaxed text-[var(--color-text-secondary)]">Data di atas sudah benar. Saya bersedia mengikuti ujian sesuai jadwal dan ketentuan panitia.</FormLabel>
                        </label>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <button type="submit" disabled={submitting} className="btn-ghost justify-center !min-h-[56px] text-base sm:justify-self-start sm:!px-10">
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" /> Mengirim…
                      </>
                    ) : (
                      <>
                        Kirim pendaftaran <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </button>
                </motion.div>
              </motion.form>
            </Form>
          )}
        </div>

        <aside className="grid content-start gap-6 lg:col-span-4">
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow">Alur peserta</p>
            <ol className="mt-5 grid gap-5">
              {[
                ['Isi formulir', 'Pilih kategori dan lengkapi data.'],
                ['Simpan link pribadi', 'Nomor peserta dan link kartu langsung muncul.'],
                ['Datang dan diuji', 'Juri menilai bacaan di hari Imtihan.'],
                ['Lihat nilai langsung', 'Nilai dan peringkat muncul otomatis di link Anda.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[oklch(86%_0.14_88_/_0.6)] font-display text-sm font-bold text-[var(--color-accent)]">{i + 1}</span>
                  <div>
                    <p className="font-display font-semibold uppercase tracking-[0.1em] text-[var(--color-text-primary)]">
                      <GlowText text={t} />
                    </p>
                    <p className="text-sm text-[var(--color-text-muted)]">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow" style={{ color: 'var(--color-primary)' }}>Sudah daftar, lupa link?</p>
            <p className="mb-4 mt-2 text-sm text-[var(--color-text-muted)]">Masukkan nomor peserta dan 4 angka terakhir WhatsApp yang didaftarkan.</p>
            <CekLink />
          </div>
          <div className={`${panelCls} p-6`}>
            <p className="eyebrow">Untuk guru ngaji</p>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">Bagikan link pendaftaran ini ke grup WhatsApp majelis Anda.</p>
            <a href={waShare(shareText)} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald mt-4">
              <Share2 className="h-4 w-4" /> Bagikan ke WhatsApp
            </a>
          </div>
        </aside>
      </section>
    </>
  )
}
