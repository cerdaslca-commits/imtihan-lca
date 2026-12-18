# Web Imtihan LCA

Web resmi **Haflah Imtihan Lembaga Cerdas Al-Qur'an**. Web ini khusus untuk kegiatan Imtihan, terpisah dari Portal LCA. Isinya: maksud, tujuan, dan latar belakang; kepesertaan dan syarat; pendaftaran; jadwal; sistem ujian dan penilaian otomatis; dewan juri; profil santri; juara; sejarah; serta donasi (QRIS, Midtrans, transfer).

## Halaman

| Alamat | Untuk | Isi |
|---|---|---|
| `/` | Umum | Beranda: hitung mundur, maksud dan tujuan, kategori, juara Ke-7, cuplikan sejarah, ajakan donasi |
| `/tentang` | Umum | Arti, maksud, latar belakang, dasar, dan tujuan Imtihan |
| `/kepesertaan` | Umum | Kategori, syarat, benefit, rujukan guru ngaji, pamflet, tata tertib, alur |
| `/daftar` | Calon peserta | Formulir: guru ngaji (dari daftar guru LCA), syarat medsos, link video Maryam 1–5 atau kirim via WA, foto. Hasilnya nomor peserta dan link kartu |
| `/kartu/<token>` | Peserta | Kartu peserta dan nilai langsung (bacaan/kuis atau poin 1–4, nilai tajwid, predikat, catatan juri) |
| `/jadwal` | Umum | Hitung mundur, rundown, denah, peta, unduhan |
| `/sistem-pengujian` | Umum & juri | Alur ujian, materi Tahsin dan Tahfizh, rumus nilai, predikat, simulasi penilaian |
| `/dewan-juri` | Umum | Profil tiap juri (foto dan bio diisi panitia) |
| `/santri`, `/santri/<nomor>` | Umum | Profil santri peserta. Tampil setelah dibuka panitia; foto hanya ditampilkan bila diizinkan |
| `/juara`, `/hasil` | Umum | Juara tahun ini (setelah diumumkan), papan nilai, dan juara tahun-tahun lalu |
| `/sejarah` | Umum | Sejarah Imtihan per tahun, dengan foto dan video bergerak |
| `/dokumentasi-2025` | Umum | Dokumentasi lengkap Imtihan Ke-7 |
| `/donasi` | Donatur | QRIS, Midtrans, transfer bank, konfirmasi WA, hadiah barang, proposal |
| `/panitia-imtihan` | Umum | Susunan panitia |
| `/panitia` | Panitia | Dasbor dengan tab: peserta (verifikasi video), juri (link dan profil), penilaian, guru ngaji (impor), dokumen rahasia, susunan panitia, pengaturan |
| `/juri/<token>` | Tiap juri | Ruang penilaian pribadi, termasuk lembar soal rahasia |

## Penilaian (mengikuti format penilaian Imtihan LCA)

**Tahsin** (TS dan TN), maksimal 190 per juri:

- **Bacaan:** nilai awal 90, dipotong per kesalahan, paling rendah 70.

  | Kesalahan | Potongan |
  |---|---|
  | Huruf | 1 |
  | Tanda baca (harakat) | 1 |
  | Panjang pendek (mad) | 1 |
  | Hukum tajwid | 2 |

- **Kuis ilmu tajwid:** 5 soal × 20.

**Tahfizh Juz 30** (TF), maksimal 100 per juri:

- **Poin 1:** membaca surat, nilai 5–10.
- **Poin 2–4:** masing-masing 3 soal × 10, dengan nilai sebagian 5.
- **Nilai tajwid:** A+ sampai C-.

**Nilai akhir:**

- Nilai akhir adalah rata-rata (atau jumlah) nilai semua juri. Nilai menjadi *final* setelah dinilai sejumlah juri yang ditentukan.
- Bila nilai sama: nilai tajwid yang lebih tinggi didahulukan, lalu potongan yang lebih sedikit.
- Predikat dihitung dari persentase: Mumtaz ≥90%, Jayyid Jiddan ≥80%, Jayyid ≥70%, Maqbul ≥60%.

Semua angka di atas bisa diubah di **Dasbor panitia → Pengaturan**. Nilai yang sudah masuk langsung dihitung ulang.

## Soal ujian (rahasia)

Soal **tidak** disimpan di repo atau folder `public/`.

1. Unggah PDF soal di **Dasbor panitia → Dokumen**.
2. Soal hanya bisa dibuka juri sesuai kategorinya, lewat link pribadi juri.
3. Bila PDF memuat tulisan "KODE A", "KODE B", dan seterusnya, halaman soal otomatis dipetakan per kode.

Teks MC dan LPJ juga diunggah di tab yang sama dan hanya untuk panitia.

## Guru ngaji

Daftar guru dipakai di formulir pendaftaran ("santri dari guru siapa").

- **Tambah satu per satu** di tab **Guru ngaji**.
- **Impor sekaligus:** salin dari LCA Online atau Excel, satu baris per guru dengan format `Nama;Kantor;Majelis`.

## Menjalankan di komputer

```bash
pnpm install
pnpm run build
PANITIA_KEY=rahasia pnpm start
# buka http://localhost:3000
```

Kalau `PANITIA_KEY` tidak diisi, server membuat kunci acak dan menampilkannya di log.

## Memasang di Railway (terpisah dari portal-lca)

1. Buat repo GitHub baru, misalnya `cerdaslca-commits/imtihan-lca`, lalu unggah isi folder ini.
2. Di Railway, pilih **New Project → Deploy from GitHub repo**, lalu pilih repo tersebut. Build dan start sudah diatur di `railway.json`.
3. Di tab **Variables**, isi:
   - `PANITIA_KEY` = kata sandi panjang untuk panitia
   - `DATA_DIR` = `/data`
4. Di tab **Settings → Volumes**, tambahkan Volume dengan mount path `/data`.
   **Wajib.** Tanpa Volume, data pendaftar dan nilai hilang setiap kali deploy ulang.
5. Di **Settings → Networking**, tambahkan custom domain `imtihan.cerdaslca.org`. Lalu buat record CNAME di pengelola domain sesuai petunjuk Railway.

## Alur hari Imtihan

1. **Ketua panitia** membuka `/panitia#k=<PANITIA_KEY>`, lalu membagikan link itu hanya ke sesama panitia (tombol "Salin link panitia").
2. **Tab Juri:** tambahkan juri dan pilih kategorinya, lalu tekan **Kirim WA**. Setiap juri menerima link pribadinya.
3. **Tab Peserta:** periksa video pendaftar lalu tekan **Verifikasi**, dan tandai kehadiran. Peserta otomatis tercatat hadir saat juri pertama menyimpan nilai.
4. **Juri** memilih peserta dan kode soal yang diambil peserta, lalu mencatat kesalahan bacaan dan jawaban kuis/poin, kemudian menekan **Simpan nilai**. Nilai langsung muncul di kartu peserta, papan nilai, dan dasbor panitia.
5. **Setelah ujian selesai:** nyalakan **Umumkan juara**, nyalakan **Kunci penilaian**, lalu unduh **Ekspor CSV** untuk arsip dan sertifikat.

## Cadangan data

Semua data tersimpan di `DATA_DIR`: `imtihan.json`, folder `uploads/` (foto), dan `private/` (soal dan dokumen rahasia). Unduh **Ekspor CSV** secara berkala dari dasbor panitia sebagai cadangan.
