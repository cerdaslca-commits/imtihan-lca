import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { DEFAULT_RULES } from '../shared/scoring.js'
import { ACARA, KATEGORI, SYARAT, BENEFIT, TATA_TERTIB, KONTEN, JADWAL, DONASI, JURI, PANITIA, GURU, ABSENSI } from './seed.js'

export const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data')
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads')
export const PRIVATE_DIR = path.join(DATA_DIR, 'private')
const FILE = path.join(DATA_DIR, 'imtihan.json')
const SANTRI_FILE = path.join(path.dirname(new URL(import.meta.url).pathname), 'data', 'santri-lca.json')
/** Versi data santri LCA Online yang dibawa kode. Naikkan bila file santri-lca.json diperbarui. */
const SANTRI_VERSI = '2026-11-18'

/** Daftar santri dari LCA Online (Data KBM Agustus–November 2026): hanya nama dan guru. */
function seedSantri(d) {
  d.santriLca ||= []
  if (d.meta?.santriVersi === SANTRI_VERSI) return
  let list = []
  try {
    list = JSON.parse(fs.readFileSync(SANTRI_FILE, 'utf8'))
  } catch {
    return
  }
  const guruBy = new Map(d.guru.map((g) => [g.nama.toLowerCase(), g]))
  const ada = new Set(d.santriLca.map((x) => (x.nama + '|' + x.guruNama).toLowerCase()))
  for (const x of list) {
    let g = guruBy.get(x.guru.toLowerCase())
    if (!g && x.guru) {
      g = { id: uid(), nama: x.guru, kantor: '', majelis: '' }
      d.guru.push(g)
      guruBy.set(x.guru.toLowerCase(), g)
    }
    const key = (x.nama + '|' + (g?.nama || '')).toLowerCase()
    if (ada.has(key)) continue
    ada.add(key)
    d.santriLca.push({ id: uid(), nama: x.nama, guruId: g?.id || '', guruNama: g?.nama || '', sumber: 'LCA Online' })
  }
  d.meta = { ...(d.meta || {}), santriVersi: SANTRI_VERSI }
}

/**
 * Pindah lokasi Imtihan Ke-8 (20 Des 2026) dari Kancab 2 Katapang ke Kancab LCA 3 Cimahi.
 * Berjalan sekali saja (ditandai meta.lokasiVersi) agar perubahan panitia sesudahnya tidak tertimpa.
 * Tata tertib & tempat di susunan acara hanya diganti bila masih berisi teks lama.
 */
const LOKASI_VERSI = '2026-12-18-kancab3-cimahi'
function migrasiLokasi(d) {
  if (d.meta?.lokasiVersi === LOKASI_VERSI) return false
  const s = d.settings
  s.acara.tempat = ACARA.tempat
  s.acara.alamat = ACARA.alamat
  s.acara.tempat2 = ACARA.tempat2
  s.acara.mapsUrl = ACARA.mapsUrl
  const ganti = {
    'Registrasi ulang di teras Masjid Jami Baiturrahman PSA pukul 06.30–07.00. Seluruh peserta langsung ke masjid untuk mengisi kehadiran.': TATA_TERTIB[0],
    'Peserta Tahfizh maju ke podium masjid; peserta Tahsin menuju Kancab 2 sesuai ruang kategori (usia sekolah / non sekolah).': TATA_TERTIB[4],
    'Peserta yang belum dipanggil tetap menunggu di masjid, dan kembali ke masjid setelah selesai ujian Tahsin.': TATA_TERTIB[6],
  }
  if (Array.isArray(s.tataTertib)) s.tataTertib = s.tataTertib.map((t) => ganti[t] ?? t)
  if (Array.isArray(s.jadwal)) s.jadwal = s.jadwal.map((j) => (j.tempat === 'Masjid' || j.tempat === 'Kancab 2 & Masjid' ? { ...j, tempat: 'Kancab 3' } : j))
  d.meta = { ...(d.meta || {}), lokasiVersi: LOKASI_VERSI }
  return true
}

/**
 * Ganti juri: Akbar Wandani dihapus, diganti Kusnadi, S.Pd. (kategori & bidang sama).
 * Berjalan sekali saja (ditandai meta.juriVersi). Nilai Akbar yang hanya ada pada santri uji coba
 * ("Santri Testing") ikut dihapus; bila ada nilai pada santri sungguhan, Akbar dinonaktifkan
 * dan disembunyikan saja supaya nilai itu tidak hilang.
 */
const JURI_VERSI = '2026-12-19-kusnadi-ganti-akbar'
function migrasiJuri(d) {
  if (d.meta?.juriVersi === JURI_VERSI) return false
  d.juri ||= []
  d.nilai ||= []
  const i = d.juri.findIndex((j) => /^akbar wandani/i.test(String(j.nama || '').trim()))
  const sudahAda = d.juri.some((j) => /^kusnadi\b/i.test(String(j.nama || '').trim()))
  const lama = i >= 0 ? d.juri[i] : null
  const baru = { id: uid(), token: token(), nama: 'Kusnadi, S.Pd.', hp: '', foto: '', bio: '', bidang: lama?.bidang || 'Juri Tajwid', kategori: lama?.kategori?.length ? [...lama.kategori] : ['TS', 'TN'], tampil: true, aktif: true, createdAt: new Date().toISOString() }
  if (lama) {
    const pesertaUji = new Set((d.peserta || []).filter((p) => /test/i.test(p.nama || '')).map((p) => p.id))
    const nilaiLama = d.nilai.filter((n) => n.juriId === lama.id)
    if (nilaiLama.every((n) => pesertaUji.has(n.pesertaId))) {
      d.nilai = d.nilai.filter((n) => n.juriId !== lama.id)
      d.juri.splice(i, 1, ...(sudahAda ? [] : [baru]))
    } else {
      lama.aktif = false
      lama.tampil = false
      lama.token = token()
      if (!sudahAda) d.juri.splice(i + 1, 0, baru)
    }
  } else if (!sudahAda) d.juri.push(baru)
  d.meta = { ...(d.meta || {}), juriVersi: JURI_VERSI }
  return true
}

/**
 * Rundown & denah resmi Imtihan Ke-8 (Kancab LCA 3 Cimahi, Lantai 3 & Lantai 2).
 * Berjalan sekali saja (ditandai meta.rundownVersi). Susunan acara diganti seluruhnya dengan rundown
 * fiks dari panitia; tata tertib hanya diganti pada butir yang masih berisi teks lama.
 */
const RUNDOWN_VERSI = '2026-12-19-rundown-fiks-padasuka'
function migrasiRundown(d) {
  if (d.meta?.rundownVersi === RUNDOWN_VERSI) return false
  const s = d.settings
  s.jadwal = structuredClone(JADWAL)
  const ganti = {
    'Registrasi ulang di Kancab LCA 3 Cimahi pukul 06.30–07.00 untuk mengisi kehadiran.': TATA_TERTIB[0],
    'Duduk tertib di tempat yang ditentukan: akhwat di kanan, ikhwan di kiri. Dilarang gaduh; boleh makan asal tidak mengotori tempat.': TATA_TERTIB[1],
    'Peserta menuju ruang ujian sesuai kategori (Tahsin usia sekolah / Tahsin non sekolah / Tahfizh) sesuai arahan panitia.': TATA_TERTIB[4],
    'Peserta yang belum dipanggil tetap menunggu di ruang tunggu, dan kembali ke ruang acara setelah selesai ujian.': TATA_TERTIB[6],
  }
  if (Array.isArray(s.tataTertib)) s.tataTertib = s.tataTertib.map((t) => ganti[t] ?? t)
  d.meta = { ...(d.meta || {}), rundownVersi: RUNDOWN_VERSI }
  return true
}

/**
 * Perbaikan alamat Kancab LCA 3 Cimahi (koreksi dari panitia). Berjalan sekali saja (meta.alamatVersi).
 */
const ALAMAT_VERSI = '2026-12-19-alamat-suka-indah-viii'
function migrasiAlamat(d) {
  if (d.meta?.alamatVersi === ALAMAT_VERSI) return false
  d.settings.acara.alamat = ACARA.alamat
  d.meta = { ...(d.meta || {}), alamatVersi: ALAMAT_VERSI }
  return true
}

/**
 * Registrasi ulang (absensi) digital dengan kunci lokasi Kancab LCA 3 Cimahi, dibuka Ahad 20 Des 2026 pukul 06.30 WIB.
 * Berjalan sekali saja (meta.absenVersi). Bila dijalankan sebelum registrasi dibuka, tanda "hadir" lama
 * (dari uji coba penilaian sebelum hari H) dikosongkan agar hitungan kehadiran mulai dari nol.
 */
const ABSEN_VERSI = '2026-12-20-absen-lokasi-kancab3'
function migrasiAbsen(d) {
  d.absensi ||= []
  if (d.meta?.absenVersi === ABSEN_VERSI) return false
  d.settings.absensi = { ...structuredClone(ABSENSI), ...(d.settings.absensi || {}) }
  if (Date.now() < Date.parse(ABSENSI.buka)) {
    let n = 0
    for (const p of d.peserta || []) {
      if (p.hadir) n++
      p.hadir = false
      delete p.hadirAt
      delete p.hadirVia
      delete p.hadirJarak
    }
    if (n) console.log(`  Absensi: ${n} tanda hadir uji coba dikosongkan sebelum registrasi dibuka.`)
  }
  d.meta = { ...(d.meta || {}), absenVersi: ABSEN_VERSI }
  return true
}

export const token = (n = 18) => crypto.randomBytes(n).toString('base64url')
export const uid = () => crypto.randomBytes(6).toString('hex')

export const DEFAULT_SETTINGS = {
  acara: { ...ACARA },
  pendaftaranDibuka: true,
  kategori: structuredClone(KATEGORI),
  rules: structuredClone(DEFAULT_RULES),
  metode: 'rata',
  jumlahJuri: 2,
  batasLulus: 60,
  tampilkanPeringkat: true,
  tampilkanProfilSantri: true,
  umumkanJuara: false,
  kunciPenilaian: false,
  syarat: [...SYARAT],
  benefit: [...BENEFIT],
  tataTertib: [...TATA_TERTIB],
  konten: structuredClone(KONTEN),
  jadwal: structuredClone(JADWAL),
  absensi: structuredClone(ABSENSI),
  donasi: structuredClone(DONASI),
  medsosPosts: [],
  sosial: {
    youtube: 'https://youtube.com/@cerdaslca',
    instagram: 'https://www.instagram.com/lembagacerdasalquran/',
    tiktok: 'https://www.tiktok.com/@lembagacerdasalquran23',
  },
}

function fresh() {
  const now = new Date().toISOString()
  return {
    meta: { createdAt: now, panitiaKey: token(15) },
    settings: structuredClone(DEFAULT_SETTINGS),
    peserta: [],
    juri: JURI.map((j) => ({ id: uid(), token: token(), hp: '', foto: '', bio: '', tampil: true, aktif: true, createdAt: now, ...j })),
    panitia: PANITIA.map(([nama, jabatan, seksi], i) => ({ id: uid(), nama, jabatan, seksi, hp: '', tampil: true, urut: i })),
    guru: GURU.map((g) => ({ id: uid(), ...g, majelis: '' })),
    santriLca: [],
    nilai: [],
    dokumen: {},
    absensi: [],
    version: 1,
  }
}

let db
let timer = null
const listeners = new Set()

export function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  fs.mkdirSync(PRIVATE_DIR, { recursive: true })
  if (fs.existsSync(FILE)) {
    db = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    const d = structuredClone(DEFAULT_SETTINGS)
    const s = db.settings || {}
    db.settings = { ...d, ...s, acara: { ...d.acara, ...(s.acara || {}) }, rules: { ...d.rules, ...(s.rules || {}), tahsin: { ...d.rules.tahsin, ...(s.rules?.tahsin || {}) }, tahfiz: { ...d.rules.tahfiz, ...(s.rules?.tahfiz || {}) }, bobot: { ...d.rules.bobot, ...(s.rules?.bobot || {}) } }, konten: { ...d.konten, ...(s.konten || {}) }, donasi: { ...d.donasi, ...(s.donasi || {}) }, absensi: { ...d.absensi, ...(s.absensi || {}) }, sosial: { ...d.sosial, ...(s.sosial || {}) } }
    for (const k of ['peserta', 'juri', 'panitia', 'nilai', 'guru']) db[k] ||= []
    db.dokumen ||= {}
    db.meta ||= {}
    db.meta.panitiaKey ||= token(15)
    const sebelum = db.meta.santriVersi
    seedSantri(db)
    const pindah = migrasiLokasi(db)
    const gantiJuri = migrasiJuri(db)
    const rundown = migrasiRundown(db)
    const alamat = migrasiAlamat(db)
    const absen = migrasiAbsen(db)
    if (db.meta.santriVersi !== sebelum || pindah || gantiJuri || rundown || alamat || absen) writeNow()
  } else {
    db = fresh()
    seedSantri(db)
    db.meta.lokasiVersi = LOKASI_VERSI
    migrasiJuri(db)
    db.meta.rundownVersi = RUNDOWN_VERSI
    db.meta.alamatVersi = ALAMAT_VERSI
    db.meta.absenVersi = ABSEN_VERSI
    writeNow()
  }
  return db
}

function writeNow() {
  const tmp = FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1))
  fs.renameSync(tmp, FILE)
}

export function commit() {
  db.version = (db.version || 0) + 1
  clearTimeout(timer)
  timer = setTimeout(() => {
    try {
      writeNow()
    } catch (e) {
      console.error('Gagal menyimpan data:', e)
    }
  }, 150)
  for (const fn of listeners) fn(db.version)
}

export function flush() {
  clearTimeout(timer)
  writeNow()
}

export const onChange = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const getDb = () => db
export const dataFile = FILE
