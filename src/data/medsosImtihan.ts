// Postingan Imtihan di kanal YouTube resmi LCA (@cerdaslca), dibaca langsung dari YouTube 13 Nov 2026.
// tanggal = tanggal unggah; tahun = tahun pelaksanaan Imtihan.
export type YtImtihan = { id: string; judul: string; tanggal: string; tahun: string; ke?: string; durasi: number; short?: boolean; ket?: string }

export const YT_IMTIHAN: YtImtihan[] = [
  { id: 'ld4X4PWV2O0', judul: 'Imtihan ke 2 Lembaga Cerdas Al Quran', tanggal: '2021-01-01', tahun: '2020', ke: 'Ke-2', durasi: 258, ket: 'Imtihan bagi santri yang telah menuntaskan Pra Tahsin menuju Tahsin: sudah membaca Al-Qur’an dengan baik dan benar, menguasai tajwid dan makharijul huruf.' },
  { id: 'OU7rchKhnjw', judul: 'Generasi Al-Qur’an Milenial Generasi Pilihan Handal · Imtihan Ke-4', tanggal: '2022-12-21', tahun: '2022', ke: 'Ke-4', durasi: 352, ket: 'Diikuti 59 peserta jenjang sekolah dan non sekolah; 80% dari jenjang non sekolah.' },
  { id: 'vj9ksdpvtME', judul: 'Alhamdulillah Imtihan Ke-5 telah paripurna', tanggal: '2023-12-19', tahun: '2023', ke: 'Ke-5', durasi: 29, short: true },
  { id: 'e5WnCAyeMZU', judul: 'Haflah Imtihan yang ke-5', tanggal: '2023-12-31', tahun: '2023', ke: 'Ke-5', durasi: 303, ket: 'Imtihan sebagai evaluasi dan apresiasi bagi seluruh santri LCA yang telah mengikuti tahapan pemula sampai tahsin.' },
  { id: 'q7WJyQjH1SU', judul: 'Haflah Imtihan Ke-5 · 31 Desember 2023 (1)', tanggal: '2023-12-31', tahun: '2023', ke: 'Ke-5', durasi: 56, short: true },
  { id: 'cwpdNpMr4Rk', judul: 'Haflah Imtihan Ke-5 · 31 Desember 2023 (2)', tanggal: '2023-12-31', tahun: '2023', ke: 'Ke-5', durasi: 36, short: true },
  { id: 'ZT1xwleS86U', judul: 'Alhamdulillah, Imtihan tahun ini berjalan lancar', tanggal: '2024-12-28', tahun: '2024', ke: 'Ke-6', durasi: 43, short: true },
  { id: 'iausNkZByZM', judul: 'Inilah pemenang ujian tahun 2024', tanggal: '2025-01-19', tahun: '2024', ke: 'Ke-6', durasi: 532, ket: 'Tahun 2024 LCA untuk pertama kalinya juga mengadakan Imtihan Tahfidz Juz 30 yang terbuka untuk umum.' },
  { id: 'CYDW4Pap-Ck', judul: 'Alhamdulillah Imtihan Ke-7 berjalan lancar', tanggal: '2025-12-22', tahun: '2025', ke: 'Ke-7', durasi: 51, short: true },
  { id: 'CU8Py9LB4RA', judul: 'Imtihan Ke-7: semangatnya tak pernah surut', tanggal: '2025-12-28', tahun: '2025', ke: 'Ke-7', durasi: 308, ket: 'Imtihan Tahsin & Tahfidz Juz 30 ke-7 selesai dengan lancar. Terima kasih untuk panitia, peserta, dan para donatur.' },
  // Tanggal unggah dan durasi belum dikonfirmasi.
  { id: '20JA7oGVRRA', judul: 'Haflah Imtihan Ke-8 · 2026', tanggal: '', tahun: '2026', ke: 'Ke-8', durasi: 0, short: true, ket: '20 Desember 2026 · Kancab LCA 3 Cimahi' },
]

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
export const ytUrl = (id: string, short?: boolean) => (short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`)
export const ytEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`

/** Tagar yang dipakai LCA pada postingan Imtihan. */
export const TAGAR_IMTIHAN = ['imtihan', 'imtihanke7', 'lembagacerdasalquran']

/** Halaman pencarian/tagar Imtihan di tiap platform. */
export const CARI_IMTIHAN: Record<string, { label: string; url: string }> = {
  youtube: { label: 'Cari “Imtihan” di kanal YouTube LCA', url: 'https://www.youtube.com/@cerdaslca/search?query=imtihan' },
  tiktok: { label: 'Buka profil TikTok LCA', url: 'https://www.tiktok.com/@lembagacerdasalquran23' },
  instagram: { label: 'Buka profil Instagram LCA', url: 'https://www.instagram.com/lembagacerdasalquran/' },
  facebook: { label: 'Buka halaman Facebook LCA', url: 'https://www.facebook.com/cerdasalquran/' },
}

/** Tautan postingan medsos lain (IG/TikTok/FB) yang ditambahkan panitia dari dasbor. */
export type PostMedsos = { url: string; judul: string; tahun: string }

export function platformOf(url: string): 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'lain' {
  if (/youtu\.?be/.test(url)) return 'youtube'
  if (/tiktok\.com/.test(url)) return 'tiktok'
  if (/instagram\.com/.test(url)) return 'instagram'
  if (/facebook\.com|fb\.watch/.test(url)) return 'facebook'
  return 'lain'
}

/** URL embed resmi tiap platform (tanpa skrip pihak ketiga). */
export function embedOf(url: string): { src: string; tall: boolean } | null {
  let m: RegExpMatchArray | null
  if ((m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) return { src: ytEmbed(m[1]).replace('autoplay=1&', ''), tall: /shorts\//.test(url) }
  if ((m = url.match(/tiktok\.com\/@[^/]+\/(?:video|photo)\/(\d+)/))) return { src: `https://www.tiktok.com/embed/v2/${m[1]}`, tall: true }
  if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/))) return { src: `https://www.instagram.com/${m[1]}/${m[2]}/embed/captioned/`, tall: true }
  if (/facebook\.com|fb\.watch/.test(url)) return { src: `https://www.facebook.com/plugins/${/\/videos\/|\/reel\/|fb\.watch/.test(url) ? 'video' : 'post'}.php?href=${encodeURIComponent(url)}&show_text=true&width=500`, tall: true }
  return null
}
