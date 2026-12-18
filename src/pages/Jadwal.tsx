import { CalendarDays, Clock, Download, MapPin, Navigation } from 'lucide-react'
import { useConfig } from '@/lib/api'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { Countdown } from '@/components/site/Reel'

export default function Jadwal() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const a = s?.acara
  const cari = a ? `${a.tempat}, ${a.alamat}` : ''
  const mapsUrl = (a as { mapsUrl?: string } | undefined)?.mapsUrl
  const maps = a ? mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cari)}` : '#'
  const embed = a ? `https://www.google.com/maps?q=${encodeURIComponent(a.alamat)}&output=embed` : ''
  return (
    <>
      <PageHeader eyebrow={`Jadwal · ${a?.nama ?? ''}`} title="Kapan dan di mana" lead={a ? `${a.tanggalTeks}, pukul ${a.jam}. ${a.kapasitas}.` : ''}>
        <div className="mt-6">{a && <Countdown iso={a.tanggalISO} />}</div>
      </PageHeader>

      <section className="mx-auto grid max-w-[1280px] gap-6 px-5 py-14 md:px-8 lg:grid-cols-3">
        {[
          { icon: CalendarDays, l: 'Hari & tanggal', v: a?.tanggalTeks, k: 'Pendaftaran dibuka sekarang' },
          { icon: Clock, l: 'Waktu', v: a?.jam, k: 'Registrasi ulang mulai 06.30' },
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

      <section className="border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <SectionHead eyebrow="Susunan acara" title="Rangkaian di hari Imtihan" lead="Mengacu pada susunan acara Imtihan Ke-7 dan disesuaikan panitia untuk tahun ini." align="split" />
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
          <a href="/dokumen/rundown-acara-imtihan.xlsx" className="btn-ghost emerald mt-4" download>
            <Download className="h-4 w-4" /> Unduh rundown (Excel)
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead eyebrow="Lokasi" title={a?.tempat ?? 'Lokasi acara'} />
          <p className="mt-5 text-[var(--color-text-secondary)]">{a?.alamat}.</p>
          {a?.tempat2 ? <p className="mt-2 text-[var(--color-text-secondary)]">{a.tempat2}.</p> : null}
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">Registrasi, pembukaan, ujian Tahsin &amp; Tahfizh, hingga penutupan berlangsung di lokasi ini.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Navigation className="h-4 w-4" /> Buka peta
            </a>
          </div>
        </div>
        <div className="lg:col-span-7">
          {embed && (
            <iframe
              title={`Peta ${a?.tempat ?? 'lokasi'}`}
              src={embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[420px] w-full rounded-[16px] border border-[var(--color-border-soft)]"
            />
          )}
        </div>
      </section>
    </>
  )
}
