import { useState } from 'react'
import { CalendarDays, Clock, Download, MapPin, Navigation } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { Countdown } from '@/components/site/Reel'
import { AbsenBanner } from '@/components/site/AbsenBanner'

const DENAH = [
  { id: 'lokasi', label: 'Denah lokasi & parkir', src: '/media/denah-8-lokasi.webp', ket: 'Rute menuju Kancab LCA 3 Cimahi. Area parkir di Lapang RW, lalu berjalan kaki ke Kancab.' },
  { id: 'kancab', label: 'Denah Kancab 3 (Lt. 3 & Lt. 2)', src: '/media/denah-8-kancab3.webp', ket: 'Lantai 3: registrasi, panggung (Tahfizh), tempat duduk akhwat & ikhwan, ruang panitia. Lantai 2: ruang ujian Tahsin usia sekolah dan usia non sekolah.' },
  { id: 'peta', label: 'Google Maps', src: '', ket: 'Peta interaktif alamat Kancab LCA 3 Cimahi.' },
]

const ALUR = [
  'Dari area parkir (Lapang RW), seluruh peserta langsung menuju Kancab 3 LCA untuk mengisi format kehadiran.',
  'Duduk dengan tertib di tempat yang telah ditentukan: akhwat ke arah utara, ikhwan ke arah barat. Boleh makan, tapi jangan sampai mengotori tempat.',
  'Seluruh peserta wajib mengikuti pembukaan acara Imtihan.',
  'Peserta dipanggil satu per satu oleh MC. Peserta Tahfizh langsung maju ke depan panggung; peserta Tahsin langsung menuju Lantai 2 dan masuk ke ruangan sesuai kategori (usia sekolah / non sekolah).',
  'Peserta yang belum dipanggil tetap mengikuti kegiatan bersama MC sambil menunggu giliran, kecuali ada kebutuhan mendesak/syar’i.',
  'Peserta yang sudah selesai ujian Tahsin kembali ke Lantai 3.',
  'Seluruh peserta wajib mengikuti penutupan acara Imtihan.',
]

export default function Jadwal() {
  const [d, setD] = useState(0)
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const a = s?.acara
  const cari = a ? `${a.tempat}, ${a.alamat}` : ''
  const mapsUrl = (a as { mapsUrl?: string } | undefined)?.mapsUrl
  const maps = a ? mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cari)}` : '#'
  // Cari nama tempat (terdaftar di Google Maps) agar peta menampilkan satu titik kantor, bukan hasil pencarian alamat.
  const embed = a ? `https://www.google.com/maps?q=${encodeURIComponent(a.tempat || a.alamat)}&output=embed` : ''
  return (
    <>
      <PageHeader eyebrow={`Jadwal · ${a?.nama ?? ''}`} title="Kapan dan di mana" lead={a ? `${a.tanggalTeks}, pukul ${a.jam}. ${a.kapasitas}.` : ''}>
        <div className="mt-6">{a && <Countdown iso={a.tanggalISO} />}</div>
      </PageHeader>

      <section className="mx-auto grid max-w-[1280px] gap-6 px-5 py-14 md:px-8 lg:grid-cols-3">
        {[
          { icon: CalendarDays, l: 'Hari & tanggal', v: a?.tanggalTeks, k: 'Pendaftaran dibuka sekarang' },
          { icon: Clock, l: 'Waktu', v: a?.jam, k: 'Registrasi ulang digital mulai 06.30 di lokasi' },
          { icon: MapPin, l: 'Tempat', v: a?.tempat, k: a?.alamat },
        ].map(({ icon: Icon, l, v, k }) => (
          <div key={l} className={`${panelCls} p-6`}>
            <Icon className="h-6 w-6 text-[var(--color-accent)]" />
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">{l}</p>
            <p className="mt-1 font-display text-xl font-bold uppercase tracking-[0.04em]">{v}</p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{k}</p>
          </div>
        ))}
      </section>

      <AbsenBanner className="mx-auto -mt-6 max-w-[1280px] px-5 pb-14 md:px-8" />

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="Susunan acara" title="Rangkaian di hari Imtihan" lead="Rundown resmi panitia Imtihan Ke-8 di Kancab LCA 3 Cimahi. Pembukaan, Tahfizh, dan penutupan di Lantai 3; ujian Tahsin di Lantai 2." align="split" />
          <ol className="relative mt-10 grid gap-0 md:ml-4">
            <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-px bg-gradient-to-b from-[var(--color-accent)] via-[var(--color-primary)] to-transparent md:left-[7px]" />
            {(s?.jadwal ?? []).map((j, i) => (
              <li key={i} className="relative grid gap-1 pb-6 pl-8 md:grid-cols-[160px_1fr_220px] md:items-baseline md:gap-6">
                <span aria-hidden className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-bg)] shadow-[0_0_10px_var(--glow-gold)]" />
                <span className="font-display text-lg font-bold tracking-[0.06em] text-[var(--color-accent)]">{j.waktu}</span>
                <span className="text-[1.02rem] text-[var(--color-text-primary)]">
                  <GlowText text={j.acara} />
                </span>
                <span className="text-sm text-[var(--color-text-muted)]">
                  {j.pj}
                  {j.tempat ? ` · ${j.tempat}` : ''}
                </span>
              </li>
            ))}
          </ol>
          <a href="/dokumen/rundown-imtihan-8.xlsx" className="btn-ghost emerald mt-4" download>
            <Download className="h-4 w-4" /> Unduh rundown (Excel)
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead eyebrow="Lokasi & denah" title={a?.tempat ?? 'Lokasi acara'} />
          <p className="mt-5 text-[var(--color-text-secondary)]">{a?.alamat}.</p>
          {a?.tempat2 ? <p className="mt-2 text-[var(--color-text-secondary)]">{a.tempat2}.</p> : null}
          <div className="mt-6 flex flex-wrap gap-2">
            {DENAH.map((x, i) => (
              <button key={x.id} type="button" data-active={d === i} onClick={() => setD(i)} className="chip">
                {x.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">{DENAH[d].ket}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Navigation className="h-4 w-4" /> Buka peta
            </a>
            <a href="/dokumen/denah-imtihan-8.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost emerald">
              <Download className="h-4 w-4" /> Denah (PDF)
            </a>
          </div>
          <div className={`${panelCls} mt-8 p-6`}>
            <p className="eyebrow">Alur peserta di lokasi</p>
            <ol className="mt-4 grid gap-3">
              {ALUR.map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[oklch(86%_0.14_88_/_0.6)] font-display text-xs font-bold text-[var(--color-accent)]">{i + 1}</span>
                  <span className="text-sm text-[var(--color-text-secondary)]">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="lg:col-span-7">
          {DENAH[d].src ? (
            <a href={DENAH[d].src} target="_blank" rel="noopener noreferrer" title="Buka denah ukuran penuh">
              <img key={DENAH[d].id} src={DENAH[d].src} alt={DENAH[d].label} className="mx-auto max-h-[85vh] w-auto rounded-[16px] border border-[var(--color-border-soft)] bg-white p-2" />
            </a>
          ) : (
            embed && (
              <iframe
                title={`Peta ${a?.tempat ?? 'lokasi'}`}
                src={embed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[520px] w-full rounded-[16px] border border-[var(--color-border-soft)]"
              />
            )
          )}
        </div>
      </section>
    </>
  )
}
