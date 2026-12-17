import type { ReactNode } from 'react'
import { AlertTriangle, Loader2, Wifi, WifiOff } from 'lucide-react'
import { GlowText } from '@/components/site/Glow'

export function PageHeader({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-[var(--color-border-soft)] pb-12 pt-32 md:pb-16 md:pt-40">
      <div aria-hidden className="geo-pattern absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_80%_at_20%_0%,black,transparent)]" />
      <div aria-hidden className="absolute -top-24 left-[-10%] -z-10 h-[380px] w-[520px] rounded-full bg-[oklch(80%_0.15_162_/_0.10)] blur-[110px]" />
      <div className="mx-auto grid max-w-[1280px] gap-8 px-5 md:px-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="eyebrow flex items-center gap-3">
            <span aria-hidden className="h-px w-10 bg-[var(--color-accent)] shadow-[0_0_10px_var(--glow-gold)]" />
            {eyebrow}
          </p>
          <h1 className="display mt-4 text-[clamp(2.5rem,6vw,4.5rem)] text-luminous">
            <GlowText text={title} />
          </h1>
        </div>
        {(lead || children) && (
          <div className="lg:col-span-5">
            {lead && (
              <p className="max-w-[56ch] text-[1.0625rem] leading-relaxed text-[var(--color-text-secondary)]">
                <GlowText text={lead} />
              </p>
            )}
            {children}
          </div>
        )}
      </div>
    </header>
  )
}

export function Spinner({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-16 text-[var(--color-text-muted)]" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent)]" />
      <span>{label}</span>
    </div>
  )
}

export function Notice({ tone = 'info', title, children }: { tone?: 'info' | 'warn' | 'error' | 'ok'; title: string; children?: ReactNode }) {
  const color = { info: 'var(--color-info)', warn: 'var(--color-warning)', error: 'var(--color-error)', ok: 'var(--color-success)' }[tone]
  return (
    <div className="flex gap-3 rounded-xl border p-4" style={{ borderColor: `color-mix(in oklch, ${color} 45%, transparent)`, background: `color-mix(in oklch, ${color} 8%, transparent)` }} role={tone === 'error' ? 'alert' : 'status'}>
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden />
      <div>
        <p className="font-semibold text-[var(--color-text-primary)]">{title}</p>
        {children && <div className="mt-1 text-[0.95rem] text-[var(--color-text-secondary)]">{children}</div>}
      </div>
    </div>
  )
}

export function LiveDot({ online }: { online: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.16em] ${online ? 'border-[oklch(75%_0.15_150_/_0.5)] text-[var(--color-success)]' : 'border-[var(--color-border)] text-[var(--color-text-muted)]'}`}>
      {online ? (
        <>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-success)] [animation:pulse-ring_2s_ease-out_infinite]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-success)]" />
          </span>
          <Wifi className="hidden h-3.5 w-3.5" /> Langsung
        </>
      ) : (
        <>
          <WifiOff className="h-3.5 w-3.5" /> Menyambung ulang
        </>
      )}
    </span>
  )
}

export function StatusBadge({ status, juri, butuh }: { status: 'belum' | 'proses' | 'final'; juri?: number; butuh?: number }) {
  const map = {
    belum: { t: 'Belum diuji', c: 'var(--color-text-muted)' },
    proses: { t: `Dinilai ${juri ?? 0}/${butuh ?? 0} juri`, c: 'var(--color-warning)' },
    final: { t: 'Final', c: 'var(--color-success)' },
  }[status]
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium" style={{ color: map.c, borderColor: `color-mix(in oklch, ${map.c} 45%, transparent)` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: map.c }} />
      {map.t}
    </span>
  )
}

export const inputCls =
  'h-12 w-full rounded-lg border border-[var(--color-border)] bg-[oklch(14.5%_0.018_166_/_0.7)] px-4 text-[1rem] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-[border-color,box-shadow] duration-200 hover:border-[oklch(40%_0.04_165)] focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_oklch(86%_0.14_88_/_0.18),0_0_22px_var(--glow-gold-soft)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-[var(--color-error)]'

export const panelCls = 'rounded-[16px] border border-[var(--color-border-soft)] bg-[oklch(14.5%_0.018_166_/_0.75)] backdrop-blur-sm'
