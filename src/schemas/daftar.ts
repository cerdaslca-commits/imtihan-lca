import { z } from 'zod'

export const KECAMATAN = [
  'Katapang',
  'Soreang',
  'Kutawaringin',
  'Margaasih',
  'Margahayu',
  'Pameungpeuk',
  'Dayeuhkolot',
  'Banjaran',
  'Baleendah',
  'Bandung Kulon',
  'Babakan Ciparay',
  'Cimahi Selatan',
  'Lainnya',
] as const

const cek = (msg: string) => z.boolean().refine((v) => v, msg)

export const daftarSchema = z
  .object({
    nama: z.string().trim().min(3, 'Tulis nama lengkap, minimal 3 huruf.').max(80, 'Maksimal 80 huruf.'),
    jk: z.enum(['L', 'P'], { message: 'Pilih jenis kelamin.' }),
    tglLahir: z.string().optional(),
    kategori: z.string().min(1, 'Pilih kategori ujian.'),
    butuhSekolah: z.boolean(),
    umum: z.boolean(),
    sekolah: z.string().trim().max(80).optional(),
    majelis: z.string().trim().max(80).optional(),
    guruId: z.string().optional(),
    guruNama: z.string().trim().max(80).optional(),
    kecamatan: z.string().min(1, 'Pilih kecamatan.'),
    kecamatanLain: z.string().trim().max(60).optional(),
    alamat: z.string().trim().max(160).optional(),
    hp: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, ''))
      .refine((v) => /^(\+62|62|0)8\d{8,11}$/.test(v), 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.'),
    wali: z.string().trim().max(80).optional(),
    materi: z.string().trim().max(120).optional(),
    videoLink: z.string().trim().max(300).optional(),
    videoViaWa: z.boolean(),
    youtube: cek('Syarat: subscribe YouTube LCA.'),
    instagram: cek('Syarat: follow Instagram LCA.'),
    tiktok: cek('Syarat: follow TikTok LCA.'),
    izinPublikasi: z.boolean(),
    setuju: cek('Centang untuk menyatakan data sudah benar.'),
  })
  .refine((d) => !d.butuhSekolah || (d.sekolah && d.sekolah.length >= 2), { path: ['sekolah'], message: 'Nama sekolah wajib untuk kategori ini.' })
  .refine((d) => d.kecamatan !== 'Lainnya' || (d.kecamatanLain && d.kecamatanLain.length >= 2), { path: ['kecamatanLain'], message: 'Tulis nama kecamatan.' })
  .refine((d) => d.umum || (d.guruId && d.guruId !== '__lain') || (d.guruNama && d.guruNama.length >= 2), { path: ['guruId'], message: 'Pilih guru ngaji yang membimbing santri.' })
  .refine((d) => d.umum || (d.majelis && d.majelis.length >= 2), { path: ['majelis'], message: 'Tulis nama majelis atau kelompok ngaji.' })
  .refine((d) => !d.videoLink || /^https?:\/\/\S+\.\S+/.test(d.videoLink), { path: ['videoLink'], message: 'Link harus diawali https:// (YouTube, Drive, TikTok, dsb).' })
  .refine((d) => d.videoViaWa || !!d.videoLink, { path: ['videoLink'], message: 'Lampirkan link video Surat Maryam 1–5, atau pilih kirim lewat WhatsApp.' })

export type DaftarInput = z.input<typeof daftarSchema>
export type DaftarData = z.output<typeof daftarSchema>

export const cekSchema = z.object({
  nomor: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{1,4}-\d{3}$/, 'Format nomor peserta seperti TS-001.'),
  hp: z.string().trim().regex(/^\d{4}$/, 'Tulis 4 angka terakhir nomor WhatsApp.'),
})
export type CekData = z.infer<typeof cekSchema>
