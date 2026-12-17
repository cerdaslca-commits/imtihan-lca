import Timeline from '@/sections/Timeline'
import Champions from '@/sections/Champions'
import Gallery from '@/sections/Gallery'
import Videos from '@/sections/Videos'
import { PageHeader } from '@/components/site/ui'

export default function Dokumentasi2025() {
  return (
    <>
      <PageHeader eyebrow="Arsip · Haflah Imtihan Ke-7" title="Dokumentasi Imtihan 2025" lead="Ahad, 21 Desember 2025 · 1 Rajab 1447 H, Masjid Jami Baiturrahman PSA dan Kancab 2 Katapang. Rangkaian acara, para juara, galeri foto, dan video." />
      <Timeline />
      <Champions />
      <Gallery />
      <Videos />
    </>
  )
}
