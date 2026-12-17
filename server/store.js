import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { DEFAULT_RULES } from '../shared/scoring.js'
import { ACARA, KATEGORI, SYARAT, BENEFIT, TATA_TERTIB, KONTEN, JADWAL, DONASI, JURI, PANITIA, GURU } from './seed.js'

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
    db.settings = { ...d, ...s, acara: { ...d.acara, ...(s.acara || {}) }, rules: { ...d.rules, ...(s.rules || {}), tahsin: { ...d.rules.tahsin, ...(s.rules?.tahsin || {}) }, tahfiz: { ...d.rules.tahfiz, ...(s.rules?.tahfiz || {}) }, bobot: { ...d.rules.bobot, ...(s.rules?.bobot || {}) } }, konten: { ...d.konten, ...(s.konten || {}) }, donasi: { ...d.donasi, ...(s.donasi || {}) }, sosial: { ...d.sosial, ...(s.sosial || {}) } }
    for (const k of ['peserta', 'juri', 'panitia', 'nilai', 'guru']) db[k] ||= []
    db.dokumen ||= {}
    db.meta ||= {}
    db.meta.panitiaKey ||= token(15)
    const sebelum = db.meta.santriVersi
    seedSantri(db)
    if (db.meta.santriVersi !== sebelum) writeNow()
  } else {
    db = fresh()
    seedSantri(db)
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
