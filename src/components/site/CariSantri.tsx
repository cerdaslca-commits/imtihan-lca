import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, Loader2, UserSearch } from 'lucide-react'
import { api } from '@/lib/api'
import { inputCls } from '@/components/site/ui'

export type SantriLca = { id: string; nama: string; guruId: string; guruNama: string; terdaftar: boolean }

/**
 * Kolom nama dengan saran dari data santri LCA Online.
 * Memilih saran mengisi nama dan guru; mengetik bebas tetap boleh (peserta umum / belum terdata).
 */
export function CariSantri({
  value,
  onChange,
  onBlur,
  onPick,
  picked,
  disabled,
  name,
}: {
  value: string
  onChange: (v: string) => void
  onBlur?: () => void
  onPick: (s: SantriLca | null) => void
  picked: SantriLca | null
  disabled?: boolean
  name?: string
}) {
  const [list, setList] = useState<SantriLca[]>([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [aktif, setAktif] = useState(-1)
  const timer = useRef<number | undefined>(undefined)
  const seq = useRef(0)

  useEffect(() => {
    window.clearTimeout(timer.current)
    const q = value.trim()
    if (q.length < 2 || (picked && picked.nama === value)) {
      setList([])
      return
    }
    timer.current = window.setTimeout(async () => {
      const my = ++seq.current
      setBusy(true)
      try {
        const r = await api<{ hasil: SantriLca[] }>(`/api/cari-santri?q=${encodeURIComponent(q)}`)
        if (my === seq.current) {
          setList(r.hasil)
          setAktif(-1)
        }
      } catch {
        if (my === seq.current) setList([])
      } finally {
        if (my === seq.current) setBusy(false)
      }
    }, 220)
    return () => window.clearTimeout(timer.current)
  }, [value, picked])

  const pilih = (s: SantriLca) => {
    onChange(s.nama)
    onPick(s)
    setOpen(false)
    setList([])
  }
  const tampil = open && list.length > 0

  return (
    <div className="relative">
      <UserSearch aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
      <input
        name={name}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.target.value)
          if (picked && e.target.value !== picked.nama) onPick(null)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150)
          onBlur?.()
        }}
        onKeyDown={(e) => {
          if (!tampil) return
          if (e.key === 'ArrowDown') (e.preventDefault(), setAktif((a) => Math.min(a + 1, list.length - 1)))
          else if (e.key === 'ArrowUp') (e.preventDefault(), setAktif((a) => Math.max(a - 1, 0)))
          else if (e.key === 'Enter' && aktif >= 0) (e.preventDefault(), pilih(list[aktif]))
          else if (e.key === 'Escape') setOpen(false)
        }}
        className={`${inputCls} pl-11 pr-10`}
        placeholder="Ketik nama santri, pilih dari data LCA Online"
        autoComplete="off"
        role="combobox"
        aria-expanded={tampil}
        aria-controls="saran-santri"
        aria-autocomplete="list"
      />
      {busy && <Loader2 aria-hidden className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[var(--color-accent)]" />}
      {picked && !busy && <BadgeCheck aria-hidden className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-success)]" />}
      {tampil && (
        <ul id="saran-santri" role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[oklch(15%_0.02_166)] p-1 shadow-[0_20px_50px_-20px_black]">
          {list.map((s, i) => (
            <li key={s.id} role="option" aria-selected={i === aktif}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pilih(s)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left ${i === aktif ? 'bg-[oklch(86%_0.14_88_/_0.14)]' : 'hover:bg-[oklch(86%_0.14_88_/_0.08)]'}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[var(--color-text-primary)]">{s.nama}</span>
                  <span className="block truncate text-xs text-[var(--color-text-muted)]">Santri dari {s.guruNama || 'guru LCA'}</span>
                </span>
                {s.terdaftar && <span className="shrink-0 rounded-full border border-[var(--color-border)] px-2 py-0.5 text-[0.7rem] text-[var(--color-warning)]">sudah mendaftar</span>}
              </button>
            </li>
          ))}
          <li className="px-3 py-2 text-xs text-[var(--color-text-muted)]">Tidak ada di daftar? Lanjutkan mengetik nama lengkap.</li>
        </ul>
      )}
    </div>
  )
}
