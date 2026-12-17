import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FileText, Loader2, Lock } from 'lucide-react'

type Doc = { numPages: number; getPage: (n: number) => Promise<any> }

/** Menampilkan PDF soal rahasia (hanya lewat link juri) dengan pdf.js, lengkap dengan lompat ke kode soal. */
export function SoalViewer({ url, kode, onKodes }: { url: string; kode?: string; onKodes?: (k: string[]) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [doc, setDoc] = useState<Doc | null>(null)
  const [page, setPage] = useState(1)
  const [map, setMap] = useState<Record<string, number>>({})
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
        pdfjs.GlobalWorkerOptions.workerSrc = worker
        const d = (await pdfjs.getDocument({ url }).promise) as unknown as Doc
        if (!alive) return
        setDoc(d)
        const m: Record<string, number> = {}
        for (let i = 1; i <= d.numPages; i++) {
          const p = await d.getPage(i)
          const tc = await p.getTextContent()
          const text = tc.items.map((x: { str?: string }) => x.str || '').join(' ')
          for (const mm of text.matchAll(/KODE\s*[:(]?\s*\(?\s*([A-Z])\s*\)?/g)) if (!(mm[1] in m)) m[mm[1]] = i
        }
        if (!alive) return
        setMap(m)
        onKodes?.(Object.keys(m).sort())
      } catch (e) {
        setErr((e as Error).message || 'Soal tidak bisa dibuka.')
      } finally {
        setBusy(false)
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  useEffect(() => {
    if (kode && map[kode]) setPage(map[kode])
  }, [kode, map])

  useEffect(() => {
    if (!doc || !canvas.current) return
    let task: { cancel: () => void } | null = null
    ;(async () => {
      const p = await doc.getPage(page)
      const w = canvas.current!.parentElement!.clientWidth
      const base = p.getViewport({ scale: 1 })
      const scale = (w / base.width) * (window.devicePixelRatio || 1)
      const vp = p.getViewport({ scale })
      const c = canvas.current!
      c.width = vp.width
      c.height = vp.height
      c.style.width = '100%'
      task = p.render({ canvasContext: c.getContext('2d')!, viewport: vp })
    })()
    return () => task?.cancel()
  }, [doc, page])

  if (err) return <p className="p-4 text-sm text-[var(--color-error)]">{err}</p>
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
          <Lock className="h-3.5 w-3.5" /> Rahasia · khusus juri
        </span>
        {doc && (
          <span className="flex items-center gap-1">
            <button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage(page - 1)} className="grid h-9 w-9 place-items-center rounded-md border border-[var(--color-border)] disabled:opacity-30">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[64px] text-center text-sm">
              {page} / {doc.numPages}
            </span>
            <button type="button" aria-label="Halaman berikutnya" disabled={page >= doc.numPages} onClick={() => setPage(page + 1)} className="grid h-9 w-9 place-items-center rounded-md border border-[var(--color-border)] disabled:opacity-30">
              <ChevronRight className="h-4 w-4" />
            </button>
          </span>
        )}
      </div>
      <div className="relative min-h-[200px] overflow-hidden rounded-lg bg-white">
        {busy && (
          <div className="absolute inset-0 grid place-items-center text-[oklch(30%_0.02_160)]">
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Membuka soal…
            </span>
          </div>
        )}
        <canvas ref={canvas} aria-label="Lembar soal" />
      </div>
      {!busy && !Object.keys(map).length && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
          <FileText className="h-3.5 w-3.5" /> Kode soal tidak terbaca otomatis; gunakan tombol halaman.
        </p>
      )}
    </div>
  )
}
