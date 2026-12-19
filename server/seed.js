// Data awal: diambil dari dokumen Imtihan LCA (Proposal & Pamflet Imtihan Ke-8, LPJ & Rundown Imtihan Ke-7,
// Laporan Depdik Desember 2025). Semua bisa diubah panitia di dasbor.

export const ACARA = {
  nama: 'Haflah Imtihan Ke-8',
  edisi: 8,
  tanggalTeks: 'Ahad, 20 Desember 2026',
  hijriTeks: '',
  tanggalISO: '2026-12-20T07:00:00+07:00',
  jam: '07.00 – selesai',
  tempat: 'Kancab LCA 3 Cimahi',
  alamat: 'Jl. Suka Indah VIII No.45 Blok A33, Komp. Padasuka Indah, Kel. Padasuka, Kec. Cimahi Tengah, Kota Cimahi, Jawa Barat 40526',
  tempat2: '',
  mapsUrl: 'https://share.google/359GuU8eMkizD32NJ',
  tema: "Generasi Al-Qur'an Milenial, Generasi Pilihan Handal",
  kontakNama: 'Teh Nurcil',
  kontakHp: '081290251205',
  kontak2Nama: 'Ihsan Fatahillah',
  kontak2Hp: '085721224568',
  kapasitas: 'Guru ngaji, santri, dan tamu undangan ±100 orang',
}

export const KATEGORI = [
  { kode: 'TS', nama: 'Tahsin Usia Sekolah', jenis: 'tahsin', butuhSekolah: true, umum: false, deskripsi: 'Santri usia sekolah yang sudah lancar membaca Al-Qur’an (tingkat tahsin).' },
  { kode: 'TN', nama: 'Tahsin Usia Non Sekolah', jenis: 'tahsin', butuhSekolah: false, umum: false, deskripsi: 'Santri dewasa/umum binaan majelis LCA yang sudah lancar membaca.' },
  { kode: 'TF', nama: 'Tahfizh Juz 30', jenis: 'tahfiz', butuhSekolah: false, umum: true, deskripsi: 'Ujian hafalan Juz 30. Terbuka untuk umum.' },
]

export const SYARAT = [
  'Subscribe kanal YouTube Lembaga Cerdas Al-Qur’an.',
  'Follow Instagram Lembaga Cerdas Al-Qur’an.',
  'Follow TikTok Lembaga Cerdas Al-Qur’an.',
  'Mengirim video membacakan Surat Maryam ayat 1–5.',
]

export const BENEFIT = ['Sertifikat gratis untuk seluruh peserta.', 'Hadiah (free gift) untuk para juara.']

export const TATA_TERTIB = [
  'Dari area parkir (Lapang RW), seluruh peserta langsung menuju Kancab LCA 3 Cimahi untuk registrasi ulang (mengisi kehadiran) pukul 06.30–07.00 di Lantai 3.',
  'Duduk tertib di tempat yang ditentukan: akhwat ke arah utara, ikhwan ke arah barat. Dimohon tertib; boleh makan asal tidak mengotori tempat.',
  'Seluruh peserta wajib mengikuti pembukaan dan penutupan acara.',
  'Peserta hadir di ruang tunggu 15 menit sebelum giliran, lalu dipanggil sesuai nomor urut.',
  'Peserta dipanggil satu per satu oleh MC. Peserta Tahfizh langsung maju ke depan panggung (Lantai 3); peserta Tahsin langsung menuju Lantai 2 dan masuk ke ruang ujian sesuai kategori (usia sekolah / non sekolah).',
  'Peserta yang tidak hadir setelah 3 kali dipanggil akan dipanggil di urutan terakhir; bila tetap tidak hadir dinyatakan gugur.',
  'Peserta yang belum dipanggil tetap mengikuti kegiatan bersama MC di Lantai 3 sambil menunggu giliran, kecuali ada kebutuhan mendesak/syar’i. Peserta yang sudah selesai ujian Tahsin kembali ke Lantai 3.',
]

export const KONTEN = {
  arti: 'Imtihan berarti ujian, ulangan, atau tes. Haflah Imtihan adalah perayaan ujian yang di lembaga pendidikan diadakan setahun sekali.',
  maksud:
    'Haflah Imtihan Lembaga Cerdas Al-Qur’an diadakan setiap tahun untuk memberikan apresiasi sekaligus evaluasi kepada santri yang telah mengikuti Program GENCAR (Gerakan Cerdas Baca Al-Qur’an), dari tingkat pemula yang belum bisa membaca Al-Qur’an hingga tahsin yang lancar membaca, dan tahfizh.',
  latar:
    'Sejak 2007, guru ngaji LCA datang ke rumah-rumah dan majelis untuk mengajar baca Al-Qur’an secara gratis. Imtihan menjadi penanda akhir satu masa belajar: santri menunjukkan kemajuan bacaannya di hadapan dewan juri, guru ngaji melihat buah pengajarannya, dan keluarga ikut berbahagia. Imtihan perdana digelar pada 2019 dan terus berlanjut hingga kini.',
  dasar: 'QS. Az-Zukhruf: 44 — “Dan sungguh Al-Qur’an itu suatu peringatan bagimu dan bagi kaummu, dan kelak kamu akan dimintai pertanggungjawaban.”',
  tujuan: [
    'Memberi apresiasi kepada santri atas kesungguhan belajar Al-Qur’an bersama guru ngaji LCA.',
    'Mengevaluasi kemampuan bacaan (makhraj, tajwid, lagam) dan hafalan santri secara terukur.',
    'Melatih keberanian dan rasa percaya diri santri tampil membaca Al-Qur’an.',
    'Mempererat kebersamaan santri, guru ngaji, keluarga, dan masyarakat.',
  ],
}

// Rundown resmi Imtihan Ke-8 (Rundown Fiks Imtihan Padasuka, Kancab LCA 3 Cimahi).
export const JADWAL = [
  { waktu: '06.30–07.00', acara: 'Registrasi peserta (pengondisian)', pj: 'Resepsionis (Nurcil & Sari)', tempat: 'Lantai 3' },
  { waktu: '07.00–07.10', acara: 'Pembukaan', pj: 'MC (Salma & Nuri)', tempat: 'Lantai 3' },
  { waktu: '07.10–07.15', acara: 'Pembacaan ayat suci Al-Qur’an', pj: 'Aji Mulki Robbani', tempat: 'Lantai 3' },
  { waktu: '07.15–07.20', acara: 'Sambutan Ketua Panitia Imtihan', pj: 'Ihsan Fatahillah', tempat: 'Lantai 3' },
  { waktu: '07.20–07.25', acara: 'Sambutan Ketua Yayasan Al-Kalam', pj: 'Acep Ahmad Pauji', tempat: 'Lantai 3' },
  { waktu: '07.30–07.35', acara: 'Door prize untuk peserta yang pertama hadir', pj: 'MC', tempat: 'Lantai 3' },
  { waktu: '07.35–08.45', acara: 'Pengondisian peserta Imtihan', pj: 'MC & juri', tempat: 'Lantai 3' },
  { waktu: '08.45–11.00', acara: 'Pelaksanaan Imtihan Tahfizh', pj: 'MC & juri', tempat: 'Lantai 3 (panggung)' },
  { waktu: '08.45–11.00', acara: 'Pelaksanaan Imtihan Tahsin usia sekolah dan non sekolah', pj: 'MC & juri', tempat: 'Lantai 2' },
  { waktu: '08.45–11.00', acara: 'Door prize untuk peserta yang berhasil menjawab pertanyaan', pj: 'MC', tempat: 'Lantai 2' },
  { waktu: '08.45–11.00', acara: 'Door prize bagi peserta yang memberikan testimoni', pj: 'MC', tempat: 'Lantai 2' },
  { waktu: '11.00–11.15', acara: 'Pembagian hadiah juara: Tahfizh terbaik 1–3 usia sekolah', pj: 'Ihsan Fatahillah (Ketua Panitia)', tempat: 'Lantai 3' },
  { waktu: '11.00–11.15', acara: 'Pembagian hadiah juara: Tahsin terbaik 1–3 usia sekolah', pj: 'Acep Ahmad Pauji (Ketua Yayasan LCA)', tempat: 'Lantai 3' },
  { waktu: '11.00–11.15', acara: 'Pembagian hadiah juara: Tahsin terbaik 1–3 usia non sekolah', pj: 'Kushendratmo (Pembina LCA) / Evi D. (Ketua Depkip)', tempat: 'Lantai 3' },
  { waktu: '11.15–11.30', acara: 'Pembagian sertifikat', pj: 'Acep Ahmad Pauji (Ketua Yayasan LCA)', tempat: 'Lantai 3' },
  { waktu: '11.30–selesai', acara: 'Doa khotmil Qur’an dan penutupan', pj: 'MC', tempat: 'Lantai 3' },
  { waktu: '11.30–selesai', acara: 'Sesi foto bersama', pj: 'Seluruh hadirin', tempat: 'Lantai 3' },
  { waktu: '11.30–selesai', acara: 'Pembagian makan siang', pj: 'Sie. Konsumsi', tempat: 'Lantai 3' },
]

/**
 * Registrasi ulang digital (absensi) peserta, panitia, dan juri. Hanya bisa diisi di lokasi:
 * titik Kancab LCA 3 Cimahi (Google Maps) dengan radius dalam meter. Waktu dalam WIB (+07:00).
 */
export const ABSENSI = {
  aktif: true,
  buka: '2026-12-20T06:30:00+07:00',
  tutup: '2026-12-20T15:00:00+07:00',
  lat: -6.8704542,
  lng: 107.5248189,
  radius: 150,
  lokasi: 'Kancab LCA 3 Cimahi',
}

export const DONASI = {
  midtrans: 'https://app.midtrans.com/payment-links/13395bc9-6ef2-40d1-a44d-3803b0d2c9d1-et1SQP6o',
  qris: '/media/donasi/qris-lca.webp',
  qrisNama: 'LEMBAGA CERDAS ALQURAN',
  bank: [
    { nama: 'Bank Mandiri', nomor: '1320077884444', atasNama: 'Yayasan Al Kalam' },
    { nama: 'Bank BRI', nomor: '0989-01-023446-53-4', atasNama: 'Yayasan Al Kalam' },
  ],
  waKonfirmasi: '085721224568',
  waNama: 'Ihsan Fatahillah (panitia)',
}

// Dewan juri Imtihan Ke-7 (LPJ Haflah Imtihan 2025) — perbarui untuk Ke-8.
export const JURI = [
  { nama: 'Evi Dyawati', bidang: 'Juri Tajwid', kategori: ['TS', 'TN'] },
  { nama: 'Dini Oktavia', bidang: 'Juri Makhroj & Lagam', kategori: ['TS', 'TN'] },
  { nama: 'Akbar Wandani, S.Pd.I', bidang: 'Juri Tajwid', kategori: ['TS', 'TN'] },
  { nama: 'Acep Ahmad Pauji, S.Pd.I', bidang: 'Juri Makhroj & Lagam', kategori: ['TS', 'TN'] },
  { nama: 'Islah Hanifa', bidang: 'Juri Tahsin (Tahfizh)', kategori: ['TF'] },
  { nama: 'Alifa Fatihah', bidang: 'Juri Hafalan', kategori: ['TF'] },
]

// Susunan panitia Imtihan Ke-7 (LPJ 2025) — perbarui untuk Ke-8.
export const PANITIA = [
  ['Depdik LCA', 'Penanggung jawab', ''],
  ['Ihsan Fatahillah', 'Ketua pelaksana', ''],
  ['Yayang Jaka Setiana', 'Sekretaris', 'Proposal'],
  ['Ade Jaelani', 'Bendahara', ''],
  ['Kusnadi', 'Anggota', 'Acara'],
  ['Rina Rostika Dewi', 'Anggota', 'Dokumentasi'],
  ['Siti Nuraeni', 'Anggota', 'Peserta'],
  ['Yana Harliana', 'Anggota', 'Akomodasi'],
  ['Ihsan Fatahillah', 'Anggota', 'Konsumsi'],
  ['Agnia & Salma', 'MC', 'Acara'],
  ['Sari & Siti Nuraeni', 'Resepsionis', 'Peserta'],
]

/** Guru ngaji dari LCA Online (Data Guru), diambil 13 Nov 2026. Hanya nama; nomor HP tidak disimpan. */
export const GURU = [
  'Abdul Kodir Zaelani',
  'Acep Ahmad Pauji',
  'Acep Muhamad Ridwan',
  'Aep Saepuloh',
  'Agnia Nuraini Fajrin',
  'Agung Assyari',
  'Ahmad Samsudin',
  'Ai Adawiah',
  'Aji Mulki Rabbani',
  'Akbar Wandani',
  'Ali Kunderin',
  'Bagus Jaya Sumpena',
  'Buldan Badru Zaman',
  'Cecep Sutisna',
  'Cut Maulina Annisafitri',
  'Dani Ramdani',
  'Dedi Djunaedi',
  'Dedi Junaedi',
  'Dini Oktavia',
  'Entin Rustinah',
  'Erlyna',
  'Evi Dyawati',
  'Evi Kusumawati',
  'Fadlan Syahrul Hafidz',
  'Fikri Robbani',
  'Firman',
  'Firmansyah',
  'Fuad Hasyim',
  'Hisela Khotimah',
  'Ida Adawiyah',
  'Ihsan Fatahillah',
  'Imas Maryati',
  'Islah Hanifa',
  'Khusnan Usman Mubasyir',
  'Komar',
  'Kusnadi',
  'M Saepul Huda',
  'Mayang Kusuma',
  'Muhammad Imar Ramdan',
  'Muhammad Iqbal',
  'Nadia Amalia Husna',
  'Nenden Siti Maryam',
  'Neng Teti (Zahra)',
  'Ninawati',
  'Nurhasanah',
  'Ratna Dewi Hartati',
  'Rizki Ramadlan',
  'Ruli Ridwan',
  'Salma Nabila',
  'Sari Asri Brilliant',
  'Siti Maesaroh',
  'Siti Susanti',
  'Sri Mardilah',
  'Sri Mulyati',
  'Supartoni',
  'Syarif Syaef H',
  'Tanudin',
  'Teni Nur Halimah',
  'Teti Suhartini',
  'Waginah',
  'Wardinem (Ummu Hudza)',
  'Winda Aprilia',
  'Yana Harliana',
  'Yayang Jaka Setiana',
  'Yuda Suganda',
  'Yuli Fitri Anggraeni',
  'Zidane Dziaulhaq Fahdilla',
].map((nama) => ({ nama, kantor: '' }))
