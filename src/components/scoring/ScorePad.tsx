import { Minus, Plus, RotateCcw, Check, X, CircleDashed } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { ERROR_TYPES, TAHFIZ_POIN, TAJWID_GRADES, TAJWID_RULES, nilaiLembar, predikat, saranTajwid, emptySheet, type Counts, type Jawab, type Rules, type Sheet } from '@shared/scoring'
import { fmt } from '@/lib/api'

export type PadState = Sheet & { log: { type: keyof Counts; rule?: string }[] }
export const emptyPad = (jenis: string, rules?: Rules): PadState => ({ ...emptySheet(jenis, rules), log: [] })

const TONE: Record<string, string> = { huruf: 'oklch(80% 0.15 162)', harakat: 'oklch(78% 0.11 215)', mad: 'oklch(84% 0.13 125)', tajwid: 'oklch(86% 0.14 88)', hafalan: 'oklch(74% 0.15 40)' }

function add(s: PadState, type: keyof Counts, rule?: string): PadState {
  const tajwidDetail = { ...s.tajwidDetail }
  if (rule) tajwidDetail[rule] = (tajwidDetail[rule] || 0) + 1
  return { ...s, counts: { ...s.counts, [type]: s.counts[type] + 1 }, tajwidDetail, log: [...s.log, { type, rule }] }
}
function remove(s: PadState, type: keyof Counts): PadState {
  if (s.counts[type] <= 0) return s
  const log = [...s.log]
  const idx = log.map((l) => l.type).lastIndexOf(type)
  let rule: string | undefined
  if (idx >= 0) {
    rule = log[idx].rule
    log.splice(idx, 1)
  }
  const tajwidDetail = { ...s.tajwidDetail }
  if (rule && tajwidDetail[rule]) {
    tajwidDetail[rule]--
    if (!tajwidDetail[rule]) delete tajwidDetail[rule]
  }
  return { ...s, counts: { ...s.counts, [type]: s.counts[type] - 1 }, tajwidDetail, log }
}

function Counter({ id, label, sub, value, onAdd, onRemove, disabled, desc }: { id: string; label: string; sub: string; value: number; onAdd: () => void; onRemove: () => void; disabled?: boolean; desc?: string }) {
  const tone = TONE[id]
  return (
    <div className="relative overflow-hidden rounded-[14px] border bg-[oklch(14.5%_0.018_166_/_0.8)] p-4" style={{ borderColor: value ? `color-mix(in oklch, ${tone} 55%, transparent)` : 'var(--color-border-soft)', boxShadow: value ? `0 0 30px -16px ${tone}` : undefined }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-[1.05rem] font-bold uppercase tracking-[0.08em]" style={{ color: tone }}>
            {label}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">{sub}</p>
        </div>
        <span className="display text-[2.25rem] leading-none tabular-nums text-[var(--color-text-primary)]">{value}</span>
      </div>
      {desc && <p className="mt-2 text-[0.82rem] leading-snug text-[var(--color-text-muted)]">{desc}</p>}
      <div className="mt-3 grid grid-cols-[48px_1fr] gap-2">
        <button type="button" aria-label={`Kurangi ${label}`} disabled={disabled || value === 0} onClick={onRemove} className="grid h-14 place-items-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-text-secondary)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35">
          <Minus className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label={`Tambah kesalahan ${label}`}
          disabled={disabled}
          onClick={() => {
            if (navigator.vibrate) navigator.vibrate(12)
            onAdd()
          }}
          className="flex h-14 items-center justify-center gap-2 rounded-lg font-display text-base font-bold uppercase tracking-[0.1em] text-[var(--color-on-accent)] transition-[transform,filter] hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: tone, boxShadow: `0 0 22px -6px ${tone}` }}
        >
          <Plus className="h-5 w-5" /> Salah
        </button>
      </div>
    </div>
  )
}

function TajwidChips({ s, onChange, disabled }: { s: PadState; onChange: (s: PadState) => void; disabled?: boolean }) {
  return (
    <div className="mt-3">
      <p className="mb-2 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Atau ketuk hukum tajwid yang keliru</p>
      <div className="flex flex-wrap gap-1.5">
        {TAJWID_RULES.map((r) => {
          const n = s.tajwidDetail[r] || 0
          return (
            <button key={r} type="button" disabled={disabled} onClick={() => onChange(add(s, 'tajwid', r))} className={`min-h-[36px] rounded-md border px-2.5 text-[0.8rem] transition-colors active:scale-95 disabled:opacity-40 ${n ? 'border-[oklch(86%_0.14_88_/_0.7)] bg-[oklch(86%_0.14_88_/_0.14)] text-[var(--color-text-primary)]' : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[oklch(86%_0.14_88_/_0.5)]'}`}>
              {r}
              {n > 0 && <span className="ml-1.5 font-semibold text-[var(--color-accent)]">×{n}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Tombol jawaban per soal: Benar / (Sebagian) / Salah. */
function JawabRow({ no, value, opsi, sebagianLabel, onChange, disabled }: { no: number; value: Jawab; opsi: Jawab[]; sebagianLabel?: string; onChange: (v: Jawab) => void; disabled?: boolean }) {
  const meta: Record<string, { l: string; icon: typeof Check; c: string }> = {
    benar: { l: 'Benar', icon: Check, c: 'oklch(75% 0.15 150)' },
    sebagian: { l: sebagianLabel || 'Sebagian', icon: CircleDashed, c: 'oklch(80% 0.15 80)' },
    salah: { l: 'Salah', icon: X, c: 'oklch(68% 0.18 25)' },
  }
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 font-display text-sm font-bold text-[var(--color-text-muted)]">Soal {no}</span>
      <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${opsi.length}, minmax(0,1fr))` }}>
        {opsi.map((o) => {
          const m = meta[o]
          const on = value === o
          return (
            <button key={o} type="button" disabled={disabled} aria-pressed={on} onClick={() => onChange(on ? '' : o)} className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border px-2 text-[0.85rem] font-semibold transition-colors active:scale-[0.97] disabled:opacity-40" style={{ borderColor: on ? m.c : 'var(--color-border)', background: on ? `color-mix(in oklch, ${m.c} 18%, transparent)` : 'transparent', color: on ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
              <m.icon className="h-4 w-4" style={{ color: m.c }} />
              <span className="truncate">{m.l}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Ringkas({ jenis, s, rules, onUndo, canUndo, disabled }: { jenis: string; s: PadState; rules: Rules; onUndo: () => void; canUndo: boolean; disabled?: boolean }) {
  const h = nilaiLembar(jenis, s, rules)
  const p = predikat(h.persen)
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 rounded-[16px] border border-[oklch(86%_0.14_88_/_0.35)] bg-[oklch(86%_0.14_88_/_0.05)] p-5 shadow-[0_0_50px_-22px_var(--glow-gold)]">
      <div>
        <p className="eyebrow">Nilai dari juri ini</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-3">
          <AnimatePresence mode="popLayout">
            <motion.span key={h.total} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }} className="display text-[clamp(3rem,9vw,4.5rem)] leading-none text-gold-glow tabular-nums">
              {fmt(h.total)}
            </motion.span>
          </AnimatePresence>
          <span className="text-[var(--color-text-muted)]">/ {h.max}</span>
          <span className="font-display text-lg uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">{p.label}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {jenis === 'tahfiz'
            ? `Poin 1: ${h.rincian.p1} · Poin 2: ${h.rincian.p2} · Poin 3: ${h.rincian.p3} · Poin 4: ${h.rincian.p4} · Tajwid ${h.tajwidGrade}`
            : `Bacaan ${fmt(h.rincian.bacaan)} (potongan ${fmt(h.rincian.potongan)}) + Kuis ${h.rincian.kuis}`}
        </p>
      </div>
      <button type="button" disabled={disabled || !canUndo} onClick={onUndo} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] px-4 font-display text-sm font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-40">
        <RotateCcw className="h-4 w-4" /> Batalkan
      </button>
    </div>
  )
}

export function ScorePad({ jenis, state, onChange, rules, disabled }: { jenis: 'tahsin' | 'tahfiz'; state: PadState; onChange: (s: PadState) => void; rules: Rules; disabled?: boolean }) {
  const undo = () => {
    const last = state.log[state.log.length - 1]
    if (last) onChange(remove(state, last.type))
  }
  const setArr = (key: 'kuis' | 'p2' | 'p3' | 'p4', i: number, v: Jawab) => {
    const arr = [...(state[key] || [])]
    arr[i] = v
    onChange({ ...state, [key]: arr })
  }

  if (jenis === 'tahfiz') {
    const T = rules.tahfiz
    return (
      <div className="grid gap-5">
        <Ringkas jenis={jenis} s={state} rules={rules} onUndo={undo} canUndo={state.log.length > 0} disabled={disabled} />
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-[14px] border border-[var(--color-border-soft)] bg-[oklch(14.5%_0.018_166_/_0.8)] p-4">
            <p className="font-display text-[1.05rem] font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{TAHFIZ_POIN[0].label}</p>
            <p className="mb-3 text-[0.82rem] text-[var(--color-text-muted)]">{TAHFIZ_POIN[0].desc}</p>
            <Counter id="hafalan" label="Tidak lancar" sub={`−${T.p1Potong} tiap tersendat/lupa · nilai ${T.p1Min}–${T.p1Max}`} value={state.counts.hafalan} onAdd={() => onChange(add(state, 'hafalan'))} onRemove={() => onChange(remove(state, 'hafalan'))} disabled={disabled} />
          </div>
          <div className="rounded-[14px] border border-[var(--color-border-soft)] bg-[oklch(14.5%_0.018_166_/_0.8)] p-4">
            <p className="font-display text-[1.05rem] font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">Nilai tajwid</p>
            <p className="mb-3 text-[0.82rem] text-[var(--color-text-muted)]">Tekan setiap kesalahan tajwid; nilai A/B/C disarankan otomatis dan bisa diubah juri.</p>
            <Counter id="tajwid" label="Tajwid" sub="dicatat untuk saran nilai" value={state.counts.tajwid} onAdd={() => onChange(add(state, 'tajwid'))} onRemove={() => onChange(remove(state, 'tajwid'))} disabled={disabled} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TAJWID_GRADES.map((g) => {
                const saran = saranTajwid(state.counts.tajwid)
                const on = (state.tajwidGrade || saran) === g
                return (
                  <button key={g} type="button" disabled={disabled} onClick={() => onChange({ ...state, tajwidGrade: state.tajwidGrade === g ? '' : g })} className={`min-h-[40px] min-w-[44px] rounded-md border px-2 font-display text-base font-bold transition-colors ${on ? 'border-[var(--color-accent)] bg-[oklch(86%_0.14_88_/_0.18)] text-[var(--color-text-primary)]' : 'border-[var(--color-border)] text-[var(--color-text-secondary)]'}`}>
                    {g}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">{state.tajwidGrade ? 'Dipilih juri' : `Saran otomatis: ${saranTajwid(state.counts.tajwid)}`}</p>
          </div>
        </div>
        {TAHFIZ_POIN.slice(1).map((p) => (
          <div key={p.id} className="rounded-[14px] border border-[var(--color-border-soft)] bg-[oklch(14.5%_0.018_166_/_0.8)] p-4">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-[1.05rem] font-bold uppercase tracking-[0.06em] text-[var(--color-text-primary)]">{p.label}</p>
              <p className="text-[0.82rem] text-[var(--color-text-muted)]">{p.desc}</p>
            </div>
            <div className="grid gap-2">
              {Array.from({ length: T.butir }).map((_, i) => (
                <JawabRow key={i} no={i + 1} value={((state as unknown as Record<string, Jawab[]>)[p.id] || [])[i] || ''} opsi={p.opsi!} sebagianLabel={p.sebagianLabel} onChange={(v) => setArr(p.id as 'p2', i, v)} disabled={disabled} />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const T = rules.tahsin
  return (
    <div className="grid gap-5">
      <Ringkas jenis={jenis} s={state} rules={rules} onUndo={undo} canUndo={state.log.length > 0} disabled={disabled} />
      <div>
        <p className="mb-2 font-display text-sm font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">A · Soal amaliah (bacaan) · nilai {T.bacaanMin}–{T.bacaanMax}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ERROR_TYPES.map((t) => (
            <div key={t.id} className={t.id === 'tajwid' ? 'order-last col-span-full' : ''}>
              <Counter id={t.id} label={t.label} sub={`−${fmt(rules.bobot[t.id])} per kesalahan`} desc={t.desc} value={state.counts[t.id]} onAdd={() => onChange(add(state, t.id))} onRemove={() => onChange(remove(state, t.id))} disabled={disabled} />
              {t.id === 'tajwid' && <TajwidChips s={state} onChange={onChange} disabled={disabled} />}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[14px] border border-[var(--color-border-soft)] bg-[oklch(14.5%_0.018_166_/_0.8)] p-4">
        <p className="mb-3 font-display text-sm font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
          B · Soal ilmiah (kuis) · {T.kuisSoal} soal × {T.kuisPoin} poin
        </p>
        <div className="grid gap-2">
          {Array.from({ length: T.kuisSoal }).map((_, i) => (
            <JawabRow key={i} no={i + 1} value={(state.kuis || [])[i] || ''} opsi={['benar', 'salah']} onChange={(v) => setArr('kuis', i, v)} disabled={disabled} />
          ))}
        </div>
      </div>
    </div>
  )
}
