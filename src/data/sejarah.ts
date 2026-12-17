// Sejarah Imtihan LCA. Sumber: linimasa Portal LCA, Laporan Depdik 2020–2025, LPJ Haflah Imtihan Ke-7,
// Proposal & Pamflet Imtihan Ke-8, dan folder dokumentasi IMTIHAN di Google Drive LCA.

export type Juara = { kategori: string; nama: string[] }
export type Tahun = {
  tahun: string
  judul: string
  ke?: string
  tanggal?: string
  tempat?: string
  tema?: string
  ringkas: string
  poin?: string[]
  media: { type: 'img' | 'video'; src: string; poster?: string; alt: string }[]
  juara?: Juara[]
  link?: { label: string; to: string }
  akanDatang?: boolean
}

const S = '/media/sejarah/'
const K = '/media/klip/'
const M = '/media/'

export const SEJARAH: Tahun[] = [
  {
    tahun: '2019',
    judul: 'Imtihan perdana',
    ke: 'Ke-1',
    ringkas: 'Bersamaan dengan dibukanya Kantor Cabang pertama di Cipatat, LCA menggelar Imtihan santri untuk pertama kalinya. Tradisi ujian tahunan bagi santri GENCAR pun dimulai.',
    media: [],
  },
  {
    tahun: '2020',
    judul: 'Imtihan Ke-2 di masa pandemi',
    ke: 'Ke-2',
    ringkas: 'Di tengah pandemi, Imtihan kedua tetap digelar untuk santri yang telah menuntaskan Pra Tahsin menuju Tahsin: sudah membaca Al-Qur’an dengan baik dan benar, menguasai tajwid dan makharijul huruf. Videonya diunggah di YouTube LCA pada 1 Januari 2021. Lomba Cerdas Cermat yang direncanakan diganti dengan Program Hafalan Ramadhan.',
    media: [],
  },
  {
    tahun: '2021',
    judul: 'Haflah Imtihan & Cerdas Cermat',
    ke: 'Ke-3',
    tanggal: 'Ahad, 12 Desember 2021',
    tempat: 'Rumah Batik Sekar Putri, Citeureup',
    tema: 'Jadi Generasi Robbani di Bumi Pertiwi',
    ringkas: 'Imtihan kembali digelar tatap muka untuk santri tingkat tahsin, dikelompokkan menurut usia, sekaligus menjadi seleksi lomba Cerdas Cermat. Santri terbaik menerima piala dan hadiah.',
    poin: ['Target 60 peserta tahsin', 'Imtihan + seleksi dan lomba Cerdas Cermat', 'Piala dan hadiah untuk santri terbaik'],
    media: [
      { type: 'video', src: K + '2021-haflah.mp4', poster: K + '2021-haflah.webp', alt: 'Suasana Haflah Imtihan 2021' },
      { type: 'img', src: S + '2021-a.webp', alt: 'Foto bersama di panggung Haflah Imtihan 2021' },
      { type: 'img', src: S + '2021-b.webp', alt: 'Penyerahan penghargaan Haflah Imtihan 2021' },
    ],
  },
  {
    tahun: '2022',
    judul: 'Imtihan Santri Tahsin',
    ke: 'Ke-4',
    tanggal: 'Ahad, 11 Desember 2022',
    tempat: 'Cimahi',
    tema: "Generasi Al-Qur'an Milenial, Generasi Pilihan Handal",
    ringkas: 'Tema yang hingga kini menjadi jargon Imtihan mulai diusung. Diikuti 59 peserta jenjang sekolah dan non sekolah (80% non sekolah); santri tampil di panggung terbuka, lalu pulang membawa sertifikat dan piala.',
    media: [
      { type: 'img', src: S + '2022-c.webp', alt: 'Santri putri dengan sertifikat Imtihan 2022' },
      { type: 'img', src: S + '2022-b.webp', alt: 'Peserta membaca Al-Qur’an di panggung Imtihan 2022' },
      { type: 'img', src: S + '2022-i.webp', alt: 'Para juara menerima piala Imtihan 2022' },
      { type: 'img', src: S + '2022-f.webp', alt: 'Santri putra dengan sertifikat Imtihan 2022' },
      { type: 'img', src: S + '2022-w.webp', alt: 'Tilawah peserta Imtihan 2022' },
      { type: 'img', src: S + '2022-h.webp', alt: 'Penyerahan piala Imtihan 2022' },
      { type: 'img', src: S + '2022-e.webp', alt: 'Foto bersama peserta Imtihan 2022' },
    ],
  },
  {
    tahun: '2023',
    judul: 'Imtihan Santri Tahsin',
    ke: 'Ke-5',
    tanggal: 'Ahad, 17 Desember 2023',
    ringkas: 'Imtihan kelima dilaksanakan menutup tahun belajar 2023, berjalan seiring terbentuknya halaqah dan akademi guru ngaji LCA.',
    media: [],
  },
  {
    tahun: '2024',
    judul: 'Haflah Imtihan',
    ke: 'Ke-6',
    tanggal: 'Desember 2024',
    tempat: 'Kantor Pusat LCA, Tanimulya',
    ringkas: 'Imtihan keenam digelar di Kantor Pusat. Untuk pertama kalinya LCA juga mengadakan Imtihan Tahfidz Juz 30 yang terbuka untuk umum. Panitia mulai menghimpun dana dan hadiah dari para donatur.',
    media: [],
  },
  {
    tahun: '2025',
    judul: 'Haflah Imtihan Tahsin & Tahfizh',
    ke: 'Ke-7',
    tanggal: 'Ahad, 21 Desember 2025 · 1 Rajab 1447 H',
    tempat: 'Masjid Jami Baiturrahman PSA & Kancab 2 Katapang',
    tema: "Generasi Al-Qur'an Milenial, Generasi Pilihan Handal",
    ringkas: 'Pertama kalinya kategori Tahfizh Juz 30 diujikan bersama Tahsin Usia Sekolah dan Non Sekolah. Enam juri menilai makhraj, tajwid, lagam, dan hafalan; seluruh peserta menerima sertifikat.',
    poin: ['3 kategori: Tahsin Usia Sekolah, Tahsin Non Sekolah, Tahfizh Juz 30', 'Dewan juri 6 orang, panitia 16 orang', 'Dana terhimpun Rp3.405.500 serta hadiah barang dari donatur'],
    media: [
      { type: 'video', src: K + '2025-samb.mp4', poster: K + '2025-samb.webp', alt: 'Sambutan pada Haflah Imtihan Ke-7' },
      { type: 'video', src: K + '2025-reg.mp4', poster: K + '2025-reg.webp', alt: 'Peserta memenuhi masjid' },
      { type: 'img', src: M + '130901.webp', alt: 'Santri putra bersama para asatidz' },
      { type: 'video', src: K + '2025-til.mp4', poster: K + '2025-til.webp', alt: 'Tilawah peserta putra' },
      { type: 'img', src: M + '131159.webp', alt: 'Santri putri bersama guru ngaji' },
      { type: 'video', src: K + '2025-foto.mp4', poster: K + '2025-foto.webp', alt: 'Foto bersama di panggung' },
    ],
    juara: [
      { kategori: 'Tahsin Usia Sekolah', nama: ['Yenni Ariani', 'Laila Alfisyahr R.', 'Kaynanda Abqori S.'] },
      { kategori: 'Tahsin Non Sekolah', nama: ['Muhminatun', 'Elli', 'Lisyeu Suparsih'] },
      { kategori: 'Tahfizh Juz 30', nama: ['Afika Apriliyanti', 'Fathimah Zahra', 'Cantika Azahra A.P.'] },
    ],
    link: { label: 'Dokumentasi lengkap Ke-7', to: '/dokumentasi-2025' },
  },
  {
    tahun: '2026',
    judul: 'Haflah Imtihan Ke-8',
    ke: 'Ke-8',
    tanggal: 'Ahad, 20 Desember 2026',
    tempat: 'Kantor Cabang 2 LCA Katapang',
    tema: "Generasi Al-Qur'an Milenial, Generasi Pilihan Handal",
    ringkas: 'Imtihan Tahsin & Tahfidz kembali digelar. Kali ini Tahfidz Juz 30 terbuka untuk umum, pendaftaran dan penilaian juri berjalan langsung lewat web ini.',
    media: [{ type: 'img', src: M + 'pamflet-imtihan-8.webp', alt: 'Pamflet Imtihan Ke-8' }],
    link: { label: 'Daftar sekarang', to: '/daftar' },
    akanDatang: true,
  },
]

export const LAPORAN_KE7 = {
  dana: { saldoAwal: 60500, debit: 2035000, transfer: 1310000, total: 3405500, pengeluaran: 2000000, sisa: 1405500 },
  hadiahBarang: ['2 kerudung', '6 pasang sepatu', '1 set mukena', '1 sorban', '2 peci', '1 sarung', '5 set masker'],
}
