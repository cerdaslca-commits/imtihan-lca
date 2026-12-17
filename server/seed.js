// Data awal: diambil dari dokumen Imtihan LCA (Proposal & Pamflet Imtihan Ke-8, LPJ & Rundown Imtihan Ke-7,
// Laporan Depdik Desember 2025). Semua bisa diubah panitia di dasbor.

export const ACARA = {
  nama: 'Haflah Imtihan Ke-8',
  edisi: 8,
  tanggalTeks: 'Ahad, 20 Desember 2026',
  hijriTeks: '',
  tanggalISO: '2026-12-20T07:00:00+07:00',
  jam: '07.00 – selesai',
  tempat: 'Kantor Cabang 2 LCA Katapang',
  alamat: 'Komp. Permata Sompok Asri Blok H-21, RT 04 RW 21, Desa Sangkanhurip, Kec. Katapang, Kab. Bandung',
  tempat2: 'Masjid Jami Baiturrahman PSA (pembukaan & Imtihan Tahfizh)',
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
  'Registrasi ulang di teras Masjid Jami Baiturrahman PSA pukul 06.30–07.00. Seluruh peserta langsung ke masjid untuk mengisi kehadiran.',
  'Duduk tertib di tempat yang ditentukan: akhwat di kanan, ikhwan di kiri. Dilarang gaduh; boleh makan asal tidak mengotori tempat.',
  'Seluruh peserta wajib mengikuti pembukaan dan penutupan acara.',
  'Peserta hadir di ruang tunggu 15 menit sebelum giliran, lalu dipanggil sesuai nomor urut.',
  'Peserta Tahfizh maju ke podium masjid; peserta Tahsin menuju Kancab 2 sesuai ruang kategori (usia sekolah / non sekolah).',
  'Peserta yang tidak hadir setelah 3 kali dipanggil akan dipanggil di urutan terakhir; bila tetap tidak hadir dinyatakan gugur.',
  'Peserta yang belum dipanggil tetap menunggu di masjid, dan kembali ke masjid setelah selesai ujian Tahsin.',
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

export const JADWAL = [
  { waktu: '06.30–07.00', acara: 'Registrasi peserta (pengondisian)', pj: 'Resepsionis', tempat: 'Masjid' },
  { waktu: '07.00–07.10', acara: 'Pembukaan', pj: 'MC', tempat: 'Masjid' },
  { waktu: '07.10–07.15', acara: 'Pembacaan ayat suci Al-Qur’an', pj: 'Qari', tempat: 'Masjid' },
  { waktu: '07.15–07.35', acara: 'Sambutan: Ketua Panitia, Ketua Yayasan Al-Kalam, DKM, dan tokoh setempat', pj: 'MC', tempat: 'Masjid' },
  { waktu: '07.35–07.40', acara: 'Door prize untuk peserta yang pertama hadir', pj: 'MC', tempat: 'Masjid' },
  { waktu: '07.40–08.00', acara: 'Perkenalan santri (tayangan video)', pj: 'Operator/MC', tempat: 'Masjid' },
  { waktu: '08.00–08.10', acara: 'Pengondisian peserta Imtihan', pj: 'MC & juri', tempat: 'Masjid' },
  { waktu: '08.10–10.50', acara: 'Imtihan Tahsin (usia sekolah & non sekolah) dan Imtihan Tahfizh', pj: 'Dewan juri', tempat: 'Kancab 2 & Masjid' },
  { waktu: '10.50–11.00', acara: 'Door prize: menjawab pertanyaan & testimoni', pj: 'MC', tempat: 'Masjid' },
  { waktu: '11.00–11.30', acara: 'Pembagian hadiah juara 1–3 setiap kategori', pj: 'Pembina & Ketua Yayasan', tempat: 'Masjid' },
  { waktu: '11.30–11.40', acara: 'Pembagian sertifikat seluruh peserta', pj: 'Ketua Yayasan', tempat: 'Masjid' },
  { waktu: '11.40–11.50', acara: 'Foto bersama', pj: 'Seluruh hadirin', tempat: 'Masjid' },
  { waktu: '11.50–selesai', acara: 'Doa khotmil Qur’an dan penutup', pj: 'MC', tempat: 'Masjid' },
]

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
