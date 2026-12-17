import { ArrowRight, Gift, HeartHandshake } from 'lucide-react'
import { Link } from '@/lib/router'
import { GlowText } from '@/components/site/Glow'
import { ShareButtons } from '@/components/site/Share'

/** Ajakan dukungan donatur untuk hadiah dan kemeriahan Imtihan. */
export default function CTA() {
  return (
    <section id="bagikan" className="relative isolate overflow-hidden border-t border-[var(--color-border-soft)]" aria-labelledby="cta-title">
      <video src="/media/klip/2025-foto.mp4" autoPlay muted loop playsInline aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover [filter:saturate(0.6)_brightness(0.4)_blur(2px)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,oklch(10%_0.014_168_/_0.96)_0%,oklch(10%_0.014_168_/_0.86)_55%,oklch(10%_0.014_168_/_0.6)_100%)]" />
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">Untuk para donatur</p>
          <h2 id="cta-title" className="display mt-4 text-[clamp(2.1rem,4.6vw,3.5rem)] leading-[1.02] text-luminous">
            <GlowText text="Semarakkan Imtihan dengan infak dan hadiah" />
          </h2>
          <p className="mt-5 max-w-[56ch] text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
            <GlowText text="Hadiah untuk para juara, sertifikat untuk seluruh peserta, konsumsi, dan perlengkapan acara sepenuhnya ditopang dukungan muslimin dan muslimat. Bantuan bisa berupa uang maupun barang." />
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/donasi" className="btn-ghost">
              <HeartHandshake className="h-4 w-4" /> Donasi sekarang <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/donasi#hadiah" className="btn-ghost emerald">
              <Gift className="h-4 w-4" /> Kirim hadiah barang
            </Link>
          </div>
        </div>
        <div className="flex flex-col justify-end lg:col-span-5">
          <div className="rounded-[18px] border border-[oklch(86%_0.14_88_/_0.35)] bg-[oklch(12%_0.016_168_/_0.7)] p-6 shadow-[0_0_60px_-20px_var(--glow-gold)] backdrop-blur-md">
            <p className="font-display text-[1.1rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-primary)]">Bagikan kabar Imtihan</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Ajak keluarga, wali santri, dan jamaah majelis ikut mendaftar atau mendukung.</p>
            <div className="mt-5">
              <ShareButtons />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
