import { useState } from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import { SHARE_TEXT, SHARE_TITLE, shareUrl } from '@/lib/site'

const Icon = {
  wa: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
    </svg>
  ),
  fb: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
      <path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
    </svg>
  ),
  tg: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.2.2-.5.4-1 .4l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 12.9l-4.6-1.4c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.3 1.2z" />
    </svg>
  ),
}

export function ShareButtons({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false)
  const url = shareUrl()
  const text = `${SHARE_TEXT}\n${url}`
  const enc = encodeURIComponent
  const links = [
    { key: 'wa', label: 'WhatsApp', href: `https://wa.me/?text=${enc(text)}`, icon: Icon.wa, primary: true },
    { key: 'fb', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, icon: Icon.fb },
    { key: 'x', label: 'X', href: `https://twitter.com/intent/tweet?text=${enc(SHARE_TEXT)}&url=${enc(url)}`, icon: Icon.x },
    { key: 'tg', label: 'Telegram', href: `https://t.me/share/url?url=${enc(url)}&text=${enc(SHARE_TEXT)}`, icon: Icon.tg },
  ]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }
  const native = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url })
      } catch {
        /* dibatalkan */
      }
    } else copy()
  }
  const base =
    'inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 font-display text-[0.85rem] font-semibold uppercase tracking-[0.12em] transition-[background,box-shadow,color,border-color,transform] duration-200 active:scale-[0.97]'
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {links.map((l) => (
        <a
          key={l.key}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Bagikan ke ${l.label}`}
          className={
            l.primary
              ? `${base} border-[var(--color-success)] bg-[oklch(75%_0.15_150_/_0.16)] text-[var(--color-text-primary)] hover:bg-[oklch(75%_0.15_150_/_0.28)] hover:shadow-[0_0_24px_oklch(75%_0.15_150_/_0.45)]`
              : `${base} border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[oklch(80%_0.15_162_/_0.6)] hover:text-[var(--color-text-primary)] hover:shadow-[0_0_18px_var(--glow-emerald-soft)]`
          }
        >
          {l.icon}
          {(!compact || l.primary) && <span>{l.label}</span>}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Salin tautan untuk Instagram, TikTok, dan lainnya"
        className={`${base} border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[oklch(86%_0.14_88_/_0.6)] hover:text-[var(--color-text-primary)] hover:shadow-[0_0_18px_var(--glow-gold-soft)]`}
      >
        {copied ? <Check className="h-4 w-4 text-[var(--color-success)]" /> : <Link2 className="h-4 w-4" />}
        <span>{copied ? 'Tersalin' : 'Salin tautan'}</span>
      </button>
      <button
        type="button"
        onClick={native}
        aria-label="Bagikan ke aplikasi lain"
        className={`${base} border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[oklch(86%_0.14_88_/_0.6)] hover:text-[var(--color-text-primary)]`}
      >
        <Share2 className="h-4 w-4" />
        {!compact && <span>Lainnya</span>}
      </button>
    </div>
  )
}
