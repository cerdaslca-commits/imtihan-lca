import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, CreditCard, Download, ExternalLink, FileText, Gift, Landmark, MessageCircle, QrCode, Wallet } from 'lucide-react'
import { useConfig, waLink, fmtHp } from '@/lib/api'
import { PageHeader, panelCls } from '@/components/site/ui'
import { GlowText, SectionHead } from '@/components/site/Glow'
import { LAPORAN_KE7 } from '@/data/sejarah'

const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID')

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(text.replace(/[^\d]/g, '')).catch(() => {})
        setOk(true)
        toast.success(`${label} tersalin`)
        setTimeout(() => setOk(false), 2000)
      }}
      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)]"
    >
      {ok ? <Check className="h-4 w-4 text-[var(--color-success)]" /> : <Copy className="h-4 w-4" />} {ok ? 'Tersalin' : 'Salin'}
    </button>
  )
}

export default function Donasi() {
  const { data: cfg } = useConfig()
  const s = cfg?.settings
  const d = s?.donasi
  const [zoom, setZoom] = useState(false)
  const pesan = `Assalamu'alaikum. Saya ingin mengonfirmasi donasi untuk ${s?.acara.nama ?? 'Haflah Imtihan LCA'}.\nNama: \nNominal/hadiah: \nMetode: `
  return (
    <>
      <PageHeader eyebrow={`Donasi · ${s?.acara.nama ?? ''}`} title="Infak dan hadiah untuk Imtihan" lead="Dukungan Anda menjadi hadiah bagi para juara, sertifikat bagi seluruh peserta, dan kemeriahan acara bagi santri, guru ngaji, dan keluarga." />

      <section className="mx-auto grid max-w-[1280px] gap-6 px-5 py-14 md:px-8 lg:grid-cols-12">
        <div className={`${panelCls} relative overflow-hidden p-6 md:p-8 lg:col-span-5`}>
          <p className="eyebrow flex items-center gap-2">
            <QrCode className="h-4 w-4" /> QRIS
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.05em]">Pindai dengan aplikasi apa pun</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Mobile banking, GoPay, OVO, DANA, ShopeePay, dan lainnya. Atas nama {d?.qrisNama}.</p>
          <button type="button" onClick={() => setZoom(true)} className="mt-5 block w-full overflow-hidden rounded-xl bg-[oklch(97%_0.005_95)] p-3 transition-shadow hover:shadow-[0_0_40px_-10px_var(--glow-gold)]" aria-label="Perbesar QRIS">
            <img src={d?.qris} alt="QRIS Lembaga Cerdas Al-Qur'an" className="mx-auto max-h-[460px] w-auto" />
          </button>
          <a href={d?.qris} download="qris-lembaga-cerdas-alquran.webp" className="btn-ghost emerald mt-4 w-full justify-center">
            <Download className="h-4 w-4" /> Simpan gambar QRIS
          </a>
        </div>

        <div className="grid content-start gap-6 lg:col-span-7">
          <div className={`${panelCls} p-6 md:p-8`}>
            <p className="eyebrow flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Midtrans
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.05em]">Bayar online, pilih nominal sendiri</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Halaman pembayaran resmi LCA di Midtrans: QRIS, virtual account bank, kartu, dan dompet digital. Bukti otomatis terkirim ke email Anda.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href={d?.midtrans} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Wallet className="h-4 w-4" /> Donasi lewat Midtrans <ExternalLink className="h-4 w-4" />
              </a>
              <span className="text-xs text-[var(--color-text-muted)]">Tuliskan “Imtihan” di catatan bila tersedia.</span>
            </div>
          </div>

          <div className={`${panelCls} p-6 md:p-8`}>
            <p className="eyebrow flex items-center gap-2">
              <Landmark className="h-4 w-4" /> Transfer bank
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(d?.bank ?? []).map((b) => (
                <div key={b.nomor} className="rounded-xl border border-[var(--color-border)] bg-[oklch(10%_0.014_168_/_0.5)] p-4">
                  <p className="text-sm text-[var(--color-text-muted)]">{b.nama}</p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-[0.06em] text-gold-glow">{b.nomor}</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">a.n. {b.atasNama}</p>
                  <div className="mt-3">
                    <CopyBtn text={b.nomor} label={`Rekening ${b.nama}`} />
                  </div>
                </div>
              ))}
            </div>
            {d && (
              <a href={waLink(d.waKonfirmasi, pesan)} target="_blank" rel="noopener noreferrer" className="btn-ghost emerald mt-5">
                <MessageCircle className="h-4 w-4" /> Konfirmasi ke {d.waNama} · {fmtHp(d.waKonfirmasi)}
              </a>
            )}
          </div>
        </div>
      </section>

      <section id="hadiah" className="scroll-mt-24 border-y border-[var(--color-border-soft)] bg-[oklch(10.5%_0.014_168_/_0.7)] py-16">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHead eyebrow="Hadiah barang" title="Lebih suka memberi hadiah?" />
            <p className="mt-5 text-[1.0625rem] text-[var(--color-text-secondary)]">
              <GlowText text="Panitia terutama mengharapkan bantuan berbentuk barang untuk hadiah para juara: perlengkapan ibadah, perlengkapan sekolah, mushaf, atau bingkisan. Hubungi panitia agar hadiah bisa dijemput, atau antarkan langsung ke Kancab 2 Katapang maupun kantor LCA lainnya." />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {d && (
                <a href={waLink(d.waKonfirmasi, `Assalamu'alaikum. Saya ingin memberikan hadiah barang untuk ${s?.acara.nama}.`)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  <Gift className="h-4 w-4" /> Hubungi panitia
                </a>
              )}
              <a href="/dokumen/proposal-haflah-imtihan-8.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost emerald">
                <FileText className="h-4 w-4" /> Surat permohonan partisipasi
              </a>
            </div>
          </div>
          <div className={`${panelCls} p-6 lg:col-span-6`}>
            <p className="eyebrow">Laporan Imtihan Ke-7 · 2025</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Sebagai bentuk amanah, berikut ringkasan dana dan hadiah tahun lalu (LPJ Haflah Imtihan Ke-7).</p>
            <dl className="mt-5 grid grid-cols-2 gap-4">
              {[
                ['Dana terhimpun', LAPORAN_KE7.dana.total],
                ['Pengeluaran acara', LAPORAN_KE7.dana.pengeluaran],
                ['Sisa untuk Ke-8', LAPORAN_KE7.dana.sisa],
                ['Via transfer', LAPORAN_KE7.dana.transfer],
              ].map(([l, v]) => (
                <div key={l as string} className="border-l border-[var(--color-border)] pl-4">
                  <dd className="display text-[1.7rem] leading-none text-gold-glow">{rupiah(v as number)}</dd>
                  <dt className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{l}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Hadiah barang dari donatur</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {LAPORAN_KE7.hadiahBarang.map((h) => (
                <span key={h} className="rounded-md border border-[oklch(86%_0.14_88_/_0.4)] bg-[oklch(86%_0.14_88_/_0.06)] px-2.5 py-1 text-sm">
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label="QRIS" onClick={() => setZoom(false)} className="fixed inset-0 z-[60] grid place-items-center bg-[oklch(7%_0.01_168_/_0.94)] p-4">
          <img src={d?.qris} alt="QRIS Lembaga Cerdas Al-Qur'an" className="max-h-[92vh] w-auto rounded-xl bg-white p-2" />
        </div>
      )}
    </>
  )
}
