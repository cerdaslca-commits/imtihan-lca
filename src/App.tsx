import { lazy, Suspense, useEffect } from 'react'
import { Toaster } from 'sonner'
import { Ambient } from '@/components/site/Ambient'
import { useLumenPointer, useTouchGlow } from '@/components/site/Glow'
import { Spinner } from '@/components/site/ui'
import { usePath } from '@/lib/router'
import Nav from '@/sections/Nav'
import Footer from '@/sections/Footer'
import Home from '@/pages/Home'

const Tentang = lazy(() => import('@/pages/Tentang'))
const Kepesertaan = lazy(() => import('@/pages/Kepesertaan'))
const Daftar = lazy(() => import('@/pages/Daftar'))
const KartuPeserta = lazy(() => import('@/pages/KartuPeserta'))
const Jadwal = lazy(() => import('@/pages/Jadwal'))
const SistemPengujian = lazy(() => import('@/pages/SistemPengujian'))
const DewanJuri = lazy(() => import('@/pages/DewanJuri'))
const Santri = lazy(() => import('@/pages/Santri'))
const SantriProfil = lazy(() => import('@/pages/SantriProfil'))
const Juara = lazy(() => import('@/pages/Juara'))
const Hasil = lazy(() => import('@/pages/Hasil'))
const Sejarah = lazy(() => import('@/pages/Sejarah'))
const Dokumentasi2025 = lazy(() => import('@/pages/Dokumentasi2025'))
const Donasi = lazy(() => import('@/pages/Donasi'))
const MedsosImtihan = lazy(() => import('@/pages/MedsosImtihan'))
const PanitiaPublik = lazy(() => import('@/pages/PanitiaPublik'))
const Panitia = lazy(() => import('@/pages/Panitia'))
const Juri = lazy(() => import('@/pages/Juri'))
const Absen = lazy(() => import('@/pages/Absen'))

const TITLES: [RegExp, string][] = [
  [/^\/tentang/, 'Tentang Imtihan'],
  [/^\/kepesertaan/, 'Kepesertaan & syarat'],
  [/^\/daftar/, 'Pendaftaran peserta'],
  [/^\/(kartu|peserta)\//, 'Kartu peserta'],
  [/^\/jadwal/, 'Jadwal Imtihan'],
  [/^\/(absen|registrasi|daftar-ulang)/, 'Registrasi ulang'],
  [/^\/sistem-pengujian/, 'Sistem ujian & penilaian'],
  [/^\/dewan-juri/, 'Dewan juri'],
  [/^\/santri/, 'Profil santri'],
  [/^\/juara/, 'Para juara'],
  [/^\/hasil/, 'Papan nilai'],
  [/^\/sejarah/, 'Sejarah Imtihan'],
  [/^\/dokumentasi-2025/, 'Dokumentasi Imtihan Ke-7'],
  [/^\/donasi/, 'Donasi & hadiah'],
  [/^\/medsos/, 'Imtihan di medsos LCA'],
  [/^\/panitia-imtihan/, 'Panitia Imtihan'],
  [/^\/panitia/, 'Dasbor panitia'],
  [/^\/juri\//, 'Ruang juri'],
]

function route(path: string) {
  let m: RegExpMatchArray | null
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/') return <Home />
  if (p === '/tentang') return <Tentang />
  if (p === '/kepesertaan') return <Kepesertaan />
  if (p === '/daftar') return <Daftar />
  if ((m = p.match(/^\/(?:kartu|peserta)\/([\w-]+)$/))) return <KartuPeserta token={m[1]} />
  if (p === '/jadwal') return <Jadwal />
  if (p === '/absen' || p === '/registrasi' || p === '/daftar-ulang') return <Absen />
  if (p === '/sistem-pengujian') return <SistemPengujian />
  if (p === '/dewan-juri') return <DewanJuri />
  if (p === '/santri') return <Santri />
  if ((m = p.match(/^\/santri\/([\w-]+)$/))) return <SantriProfil nomor={decodeURIComponent(m[1])} />
  if (p === '/juara') return <Juara />
  if (p === '/hasil') return <Hasil />
  if (p === '/sejarah') return <Sejarah />
  if (p === '/dokumentasi-2025') return <Dokumentasi2025 />
  if (p === '/donasi') return <Donasi />
  if (p === '/medsos') return <MedsosImtihan />
  if (p === '/panitia-imtihan') return <PanitiaPublik />
  if (p === '/panitia') return <Panitia />
  if ((m = p.match(/^\/juri\/([\w-]+)$/))) return <Juri token={m[1]} />
  return (
    <div className="mx-auto max-w-[760px] px-5 pb-24 pt-40 text-center">
      <p className="display text-[5rem] text-gold-glow">404</p>
      <p className="mt-2 text-[var(--color-text-secondary)]">Halaman tidak ditemukan.</p>
      <a href="/" className="btn-ghost mt-8">
        Ke beranda
      </a>
    </div>
  )
}

export default function App() {
  useTouchGlow()
  useLumenPointer()
  const path = usePath()
  const appMode = /^\/(juri|panitia$|panitia\/)/.test(path)
  useEffect(() => {
    const t = TITLES.find(([r]) => r.test(path))?.[1]
    document.title = t ? `${t} · Imtihan LCA` : "Haflah Imtihan LCA · Lembaga Cerdas Al-Qur'an"
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [path])
  return (
    <div className="relative min-h-screen font-body">
      <Ambient />
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-[var(--color-on-accent)]">
        Lewati ke konten
      </a>
      <Nav />
      <main id="konten" className="relative z-10">
        <Suspense fallback={<div className="mx-auto max-w-[1280px] px-5 pt-32"><Spinner /></div>}>{route(path)}</Suspense>
      </main>
      {!appMode && (
        <div className="relative z-10 print:hidden">
          <Footer />
        </div>
      )}
      <Toaster theme="dark" position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: 'Barlow, system-ui, sans-serif' } }} />
    </div>
  )
}
