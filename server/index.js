import express from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load, commit, flush, onChange, getDb, token, uid, dataFile, DEFAULT_SETTINGS, UPLOAD_DIR, PRIVATE_DIR } from './store.js'
import { rekap, nilaiLembar, emptyCounts, ERROR_TYPES, TAJWID_RULES, TAJWID_GRADES, PREDIKAT, TAHFIZ_POIN, DEFAULT_RULES } from '../shared/scoring.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.resolve(__dirname, '../dist')
const PORT = Number(process.env.PORT) || 3000

load()
const db = () => getDb()
const panitiaKey = () => process.env.PANITIA_KEY || db().meta.panitiaKey

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', true)
app.use((req, res, next) => (req.path.startsWith('/api/admin/dokumen/') && req.method === 'POST' ? next() : express.json({ limit: '3mb' })(req, res, next)))

// ---------- util ----------
const clean = (v, max = 120) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '')
const cleanText = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const normHp = (v) => {
  let d = String(v || '').replace(/[^\d+]/g, '')
  if (d.startsWith('+62')) d = '0' + d.slice(3)
  else if (d.startsWith('62')) d = '0' + d.slice(2)
  return d
}
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg })
const hits = new Map()
function limit(key, max, windowMs) {
  const now = Date.now()
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs)
  arr.push(now)
  hits.set(key, arr)
  return arr.length > max
}

/** Simpan foto dari data URL (jpeg/webp/png) ke folder uploads. */
function saveFoto(dataUrl, prefix) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return ''
  const m = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/)
  if (!m) return ''
  const buf = Buffer.from(m[2], 'base64')
  if (buf.length > 1_500_000) return ''
  const ext = m[1] === 'jpg' ? 'jpeg' : m[1]
  const name = `${prefix}-${token(9)}.${ext === 'jpeg' ? 'jpg' : ext}`
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf)
  return `/uploads/${name}`
}
function removeFoto(url) {
  if (url && url.startsWith('/uploads/')) fs.rm(path.join(UPLOAD_DIR, path.basename(url)), () => {})
}

const kategoriOf = (kode) => db().settings.kategori.find((k) => k.kode === kode)
const jenisOf = (kode) => kategoriOf(kode)?.jenis || 'tahsin'
const nilaiOf = (pid) => db().nilai.filter((n) => n.pesertaId === pid)
const rekapPeserta = (p) => rekap(jenisOf(p.kategori), nilaiOf(p.id), db().settings)
const guruNama = (p) => p.guruNama || db().guru.find((g) => g.id === p.guruId)?.nama || ''
/** Nama juri yang sudah menyimpan nilai untuk peserta ini (urut waktu menilai). */
function juriPenilai(p) {
  const juriMap = new Map(db().juri.map((j) => [j.id, j]))
  return nilaiOf(p.id)
    .slice()
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
    .map((n, i) => juriMap.get(n.juriId)?.nama || `Juri ${i + 1}`)
}
/** Juri yang menilai/bertugas untuk peserta: yang sudah menilai, lalu juri aktif kategori itu yang belum. */
function juriPeserta(p) {
  const d = db()
  const sudah = new Set(nilaiOf(p.id).map((n) => n.juriId))
  const penilai = juriPenilai(p).map((nama) => ({ nama, sudah: true }))
  const bertugas = d.juri.filter((j) => j.aktif !== false && j.tampil !== false && !sudah.has(j.id) && (j.kategori || []).includes(p.kategori)).map((j) => ({ nama: j.nama, sudah: false }))
  return [...penilai, ...bertugas]
}

function ranking(kode) {
  const rows = db()
    .peserta.filter((p) => p.kategori === kode)
    .map((p) => ({ p, r: rekapPeserta(p) }))
    .filter((x) => x.r.jumlahJuri > 0)
  rows.sort((a, b) => b.r.nilaiAkhir - a.r.nilaiAkhir || b.r.gradeRank - a.r.gradeRank || a.r.potonganRata - b.r.potonganRata || a.p.nomor.localeCompare(b.p.nomor))
  let rank = 0
  let prev = null
  return rows.map((x, i) => {
    const key = `${x.r.nilaiAkhir}|${x.r.gradeRank}|${x.r.potonganRata}`
    if (key !== prev) rank = i + 1
    prev = key
    return { ...x, rank }
  })
}

const PUBLIC_KEYS = ['acara', 'pendaftaranDibuka', 'kategori', 'rules', 'metode', 'jumlahJuri', 'batasLulus', 'tampilkanPeringkat', 'tampilkanProfilSantri', 'umumkanJuara', 'kunciPenilaian', 'syarat', 'benefit', 'tataTertib', 'konten', 'jadwal', 'donasi', 'sosial', 'medsosPosts', 'absensi']
const publicSettings = () => Object.fromEntries(PUBLIC_KEYS.map((k) => [k, db().settings[k]]))

const juriPublic = (j) => ({ id: j.id, nama: j.nama, bidang: j.bidang || '', kategori: j.kategori, foto: j.foto || '', bio: j.bio || '' })
const santriPublic = (p) => ({
  nomor: p.nomor,
  nama: p.nama,
  jk: p.jk,
  kategori: p.kategori,
  majelis: p.majelis,
  guru: guruNama(p),
  sekolah: p.sekolah,
  kecamatan: p.kecamatan,
  foto: p.izinPublikasi !== false ? p.foto || '' : '',
  hadir: !!p.hadir,
})

// ---------- realtime ----------
const clients = new Set()
onChange((v) => {
  for (const res of clients) res.write(`event: update\ndata: ${v}\n\n`)
})
setInterval(() => {
  for (const res of clients) res.write(`: ping\n\n`)
}, 25000).unref()
app.get('/api/stream', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' })
  res.flushHeaders()
  res.write(`retry: 3000\nevent: update\ndata: ${db().version}\n\n`)
  clients.add(res)
  req.on('close', () => clients.delete(res))
})

// ---------- publik ----------
app.get('/api/health', (_req, res) => res.json({ ok: true, version: db().version }))
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', fallthrough: false }))

app.get('/api/config', (_req, res) => {
  const d = db()
  const perKategori = Object.fromEntries(d.settings.kategori.map((k) => [k.kode, { terdaftar: 0, dinilai: 0 }]))
  for (const p of d.peserta) {
    const c = perKategori[p.kategori]
    if (!c) continue
    c.terdaftar++
    if (nilaiOf(p.id).length) c.dinilai++
  }
  res.json({
    settings: publicSettings(),
    errorTypes: ERROR_TYPES,
    tajwidRules: TAJWID_RULES,
    tajwidGrades: TAJWID_GRADES,
    tahfizPoin: TAHFIZ_POIN,
    predikat: PREDIKAT,
    panitia: d.panitia.filter((x) => x.tampil !== false).map(({ id, nama, jabatan, seksi }) => ({ id, nama, jabatan, seksi })),
    juri: d.juri.filter((j) => j.aktif !== false && j.tampil !== false).map(juriPublic),
    guru: d.guru.map(({ id, nama, kantor }) => ({ id, nama, kantor })).sort((a, b) => a.nama.localeCompare(b.nama)),
    stats: { perKategori, totalPeserta: d.peserta.length, totalJuri: d.juri.filter((j) => j.aktif !== false).length, totalGuru: new Set(d.peserta.map(guruNama).filter(Boolean)).size, totalSantriLca: (d.santriLca || []).length },
    dokumenTersedia: { soalTahsin: !!d.dokumen['soal-tahsin'], soalTahfiz: !!d.dokumen['soal-tahfiz'] },
    version: d.version,
  })
})

function bacaPeserta(b, kat) {
  const guru = db().guru.find((g) => g.id === b.guruId)
  return {
    nama: clean(b.nama, 80),
    jk: b.jk === 'P' ? 'P' : b.jk === 'L' ? 'L' : '',
    tglLahir: /^\d{4}-\d{2}-\d{2}$/.test(b.tglLahir || '') ? b.tglLahir : '',
    kategori: kat?.kode,
    sekolah: clean(b.sekolah, 80),
    majelis: clean(b.majelis, 80),
    guruId: guru ? guru.id : '',
    guruNama: guru ? guru.nama : clean(b.guruNama, 80),
    kecamatan: clean(b.kecamatan, 60),
    alamat: clean(b.alamat, 160),
    hp: normHp(b.hp),
    wali: clean(b.wali, 80),
    materi: clean(b.materi, 120),
    videoLink: /^https?:\/\//.test(b.videoLink || '') ? clean(b.videoLink, 300) : '',
    videoViaWa: !!b.videoViaWa,
    sosial: { youtube: !!b.sosial?.youtube, instagram: !!b.sosial?.instagram, tiktok: !!b.sosial?.tiktok },
    izinPublikasi: b.izinPublikasi !== false,
  }
}

app.post('/api/daftar', (req, res) => {
  const d = db()
  if (!d.settings.pendaftaranDibuka) return bad(res, 'Pendaftaran sedang ditutup panitia.', 403)
  if (limit('daftar:' + req.ip, 20, 10 * 60 * 1000)) return bad(res, 'Terlalu banyak pendaftaran dari perangkat ini. Coba lagi beberapa menit lagi.', 429)
  const b = req.body || {}
  const kat = kategoriOf(b.kategori)
  const lca = b.santriLcaId ? (d.santriLca || []).find((x) => x.id === b.santriLcaId) : null
  if (lca && !b.guruId && !b.guruNama) b.guruId = lca.guruId
  const data = bacaPeserta(b, kat)
  if (lca) data.santriLcaId = lca.id
  if (data.nama.length < 3) return bad(res, 'Nama lengkap minimal 3 huruf.')
  if (!data.jk) return bad(res, 'Pilih jenis kelamin.')
  if (!kat) return bad(res, 'Kategori tidak dikenal.')
  if (kat.butuhSekolah && !data.sekolah) return bad(res, 'Nama sekolah wajib diisi untuk kategori ini.')
  if (!kat.umum && !data.guruNama) return bad(res, 'Pilih guru ngaji yang membimbing santri.')
  if (!kat.umum && !data.majelis) return bad(res, 'Nama majelis wajib diisi.')
  if (!data.kecamatan) return bad(res, 'Kecamatan wajib diisi.')
  if (!/^08\d{8,11}$/.test(data.hp)) return bad(res, 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.')
  if (!data.videoLink && !data.videoViaWa) return bad(res, 'Lampirkan link video bacaan Surat Maryam 1–5, atau pilih kirim lewat WhatsApp.')
  const dup = d.peserta.find((p) => p.hp === data.hp && p.nama.toLowerCase() === data.nama.toLowerCase() && p.kategori === data.kategori)
  if (dup) return res.json({ nomor: dup.nomor, token: dup.token, nama: dup.nama, kategori: dup.kategori, sudahAda: true })
  const seq = d.peserta.filter((p) => p.kategori === kat.kode).reduce((m, p) => Math.max(m, Number(p.nomor.split('-')[1]) || 0), 0) + 1
  const p = { id: uid(), nomor: `${kat.kode}-${String(seq).padStart(3, '0')}`, token: token(), ...data, foto: '', hadir: false, verifikasi: false, sumber: 'daftar', createdAt: new Date().toISOString() }
  p.foto = saveFoto(b.foto, 'santri')
  d.peserta.push(p)
  commit()
  res.status(201).json({ nomor: p.nomor, token: p.token, nama: p.nama, kategori: p.kategori })
})

app.post('/api/cek', (req, res) => {
  if (limit('cek:' + req.ip, 20, 10 * 60 * 1000)) return bad(res, 'Terlalu banyak percobaan. Coba lagi nanti.', 429)
  const nomor = clean(req.body?.nomor, 10).toUpperCase()
  const akhir = String(req.body?.hp || '').replace(/\D/g, '').slice(-4)
  const p = db().peserta.find((x) => x.nomor === nomor)
  if (!p || akhir.length < 4 || !p.hp.endsWith(akhir)) return bad(res, 'Nomor peserta atau 4 angka terakhir WhatsApp tidak cocok.', 404)
  res.json({ token: p.token, nomor: p.nomor, nama: p.nama })
})

function lembarPublik(p) {
  const d = db()
  const juriMap = new Map(d.juri.map((j) => [j.id, j]))
  const jenis = jenisOf(p.kategori)
  return nilaiOf(p.id).map((n, i) => {
    const l = nilaiLembar(jenis, n, d.settings.rules)
    const j = juriMap.get(n.juriId)
    return { juri: j?.nama || `Juri ${i + 1}`, bidang: j?.bidang || '', ...l, counts: n.counts, kuis: n.kuis, p2: n.p2, p3: n.p3, p4: n.p4, kode: n.kode || '', tajwidDetail: n.tajwidDetail || {}, catatan: n.catatan || '', updatedAt: n.updatedAt }
  })
}

app.get(['/api/kartu/:token', '/api/peserta/:token'], (req, res) => {
  const d = db()
  const p = d.peserta.find((x) => x.token === req.params.token)
  if (!p) return bad(res, 'Link peserta tidak ditemukan.', 404)
  const rk = ranking(p.kategori)
  const me = rk.find((x) => x.p.id === p.id)
  res.json({
    peserta: { ...santriPublic(p), id: p.id, foto: p.foto || '', hp: p.hp, wali: p.wali, materi: p.materi, videoLink: p.videoLink, videoViaWa: p.videoViaWa, verifikasi: !!p.verifikasi, createdAt: p.createdAt, hadirAt: p.hadirAt || '', hadirVia: p.hadirVia || '' },
    absenStatus: statusAbsen(),
    rekap: rekapPeserta(p),
    rank: me?.rank ?? null,
    totalDinilai: rk.length,
    totalKategori: d.peserta.filter((x) => x.kategori === p.kategori).length,
    perJuri: lembarPublik(p),
    settings: publicSettings(),
  })
})

/** Cari nama santri LCA Online untuk formulir pendaftaran (maks. 8 hasil, hanya nama + guru). */
const normCari = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
app.get('/api/cari-santri', (req, res) => {
  if (limit('cari:' + req.ip, 240, 10 * 60 * 1000)) return bad(res, 'Terlalu banyak pencarian. Coba lagi beberapa menit lagi.', 429)
  const q = normCari(req.query.q).slice(0, 40)
  if (q.length < 2) return res.json({ hasil: [] })
  const d = db()
  const idTerdaftar = new Set(d.peserta.map((p) => p.santriLcaId).filter(Boolean))
  const namaTerdaftar = new Set(d.peserta.filter((p) => !p.santriLcaId).map((p) => normCari(p.nama)))
  const kata = q.split(' ')
  const hasil = (d.santriLca || [])
    .map((x) => ({ x, n: normCari(x.nama) }))
    .filter(({ n }) => kata.every((k) => n.split(' ').some((w) => w.startsWith(k))) || n.replace(/ /g, '').includes(q.replace(/ /g, '')))
    .sort((a, b) => Number(!a.n.startsWith(q)) - Number(!b.n.startsWith(q)) || a.n.localeCompare(b.n))
    .slice(0, 8)
    .map(({ x, n }) => ({ id: x.id, nama: x.nama, guruId: x.guruId, guruNama: x.guruNama, terdaftar: idTerdaftar.has(x.id) || namaTerdaftar.has(n) }))
  res.json({ hasil })
})

app.get('/api/santri', (_req, res) => {
  const d = db()
  if (!d.settings.tampilkanProfilSantri) return res.json({ tampil: false, santri: [] })
  const nilaiTampil = d.settings.tampilkanPeringkat
  res.json({
    tampil: true,
    santri: d.peserta
      .slice()
      .sort((a, b) => a.nomor.localeCompare(b.nomor))
      .map((p) => {
        const r = rekapPeserta(p)
        return { ...santriPublic(p), status: r.status, nilai: nilaiTampil && r.jumlahJuri ? r.nilaiAkhir : null, persen: nilaiTampil && r.jumlahJuri ? r.persen : null, predikat: nilaiTampil ? r.predikat : null }
      }),
  })
})

app.get('/api/santri/:nomor', (req, res) => {
  const d = db()
  if (!d.settings.tampilkanProfilSantri) return bad(res, 'Profil santri belum dibuka panitia.', 403)
  const p = d.peserta.find((x) => x.nomor === String(req.params.nomor).toUpperCase())
  if (!p) return bad(res, 'Santri tidak ditemukan.', 404)
  const r = rekapPeserta(p)
  const rk = ranking(p.kategori)
  const tampil = d.settings.tampilkanPeringkat
  res.json({
    santri: santriPublic(p),
    rekap: tampil ? r : { status: r.status, jumlahJuri: r.jumlahJuri, butuhJuri: r.butuhJuri },
    rank: tampil ? rk.find((x) => x.p.id === p.id)?.rank ?? null : null,
    totalDinilai: rk.length,
    juri: juriPeserta(p),
    temanSeguru: d.peserta.filter((x) => x.id !== p.id && guruNama(x) && guruNama(x) === guruNama(p)).slice(0, 12).map((x) => ({ nomor: x.nomor, nama: x.nama, kategori: x.kategori })),
  })
})

app.get('/api/hasil', (_req, res) => {
  const d = db()
  if (!d.settings.tampilkanPeringkat) return res.json({ tampil: false, kategori: [] })
  res.json({
    tampil: true,
    kategori: d.settings.kategori.map((k) => ({
      kode: k.kode,
      nama: k.nama,
      jenis: k.jenis,
      terdaftar: d.peserta.filter((p) => p.kategori === k.kode).length,
      baris: ranking(k.kode).map(({ p, r, rank }) => ({ rank, nomor: p.nomor, nama: p.nama, majelis: p.majelis, guru: guruNama(p), foto: p.izinPublikasi !== false ? p.foto || '' : '', nilai: r.nilaiAkhir, max: r.max, persen: r.persen, predikat: r.predikat, tajwid: r.tajwidGrade, lulus: r.lulus, status: r.status, juri: r.jumlahJuri, butuh: r.butuhJuri, juriNama: juriPenilai(p) })),
    })),
  })
})

app.get('/api/juara', (_req, res) => {
  const d = db()
  if (!d.settings.umumkanJuara) return res.json({ diumumkan: false, kategori: [] })
  res.json({
    diumumkan: true,
    kategori: d.settings.kategori.map((k) => ({
      kode: k.kode,
      nama: k.nama,
      juara: ranking(k.kode)
        .filter((x) => x.rank <= 3)
        .map(({ p, r, rank }) => ({ rank, nomor: p.nomor, nama: p.nama, majelis: p.majelis, guru: guruNama(p), foto: p.izinPublikasi !== false ? p.foto || '' : '', nilai: r.nilaiAkhir, max: r.max, predikat: r.predikat })),
    })),
  })
})

// ---------- registrasi ulang (absensi) dengan kunci lokasi ----------
/** Jarak dua titik (meter), rumus haversine. */
function jarakMeter(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const rad = (x) => (x * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)))
}
const AKURASI_MAKS = 300 // meter; lebih kasar dari ini dianggap lokasi tidak presisi
const TOLERANSI_AKURASI = 50 // meter; sebagian ketidakpastian GPS di dalam gedung dimaafkan
function statusAbsen(now = Date.now()) {
  const a = db().settings.absensi || {}
  if (!a.aktif) return 'nonaktif'
  if (now < Date.parse(a.buka)) return 'belum'
  if (a.tutup && now > Date.parse(a.tutup)) return 'tutup'
  return 'buka'
}
/** Periksa posisi perangkat terhadap titik lokasi. Hasil: { ok, jarak, akurasi, radius, pesan }. */
function periksaLokasi(b) {
  const a = db().settings.absensi
  const lat = Number(b?.lat)
  const lng = Number(b?.lng)
  const akurasi = Math.max(0, Math.round(Number(b?.akurasi) || 0))
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return { ok: false, pesan: 'Lokasi perangkat tidak terbaca. Izinkan akses lokasi lalu coba lagi.' }
  const jarak = Math.round(jarakMeter(lat, lng, Number(a.lat), Number(a.lng)))
  const radius = Number(a.radius) || 150
  const base = { jarak, akurasi, radius }
  if (akurasi > AKURASI_MAKS && jarak - Math.min(akurasi, 2000) > radius) return { ...base, ok: false, pesan: `Anda berada ±${fmtJarak(jarak)} dari ${a.lokasi}. Registrasi hanya bisa dilakukan di lokasi (radius ${radius} m).` }
  if (akurasi > AKURASI_MAKS) return { ...base, ok: false, presisi: false, pesan: `Lokasi kurang presisi (±${fmtJarak(akurasi)}). Nyalakan GPS / "Lokasi akurat", dekati jendela, lalu coba lagi.` }
  const ok = Math.max(0, jarak - Math.min(akurasi, TOLERANSI_AKURASI)) <= radius
  return { ...base, ok, pesan: ok ? '' : `Anda berada ±${fmtJarak(jarak)} dari ${a.lokasi}. Registrasi hanya bisa dilakukan di lokasi (radius ${radius} m).` }
}
const fmtJarak = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`)

function tandaiHadir(x, { via, oleh = '', jarak = null, akurasi = null }) {
  x.hadir = true
  x.hadirAt = new Date().toISOString()
  x.hadirVia = via
  if (jarak != null) x.hadirJarak = jarak
  else delete x.hadirJarak
  catatAbsen(x, { aksi: 'hadir', via, oleh, jarak, akurasi })
}
function batalHadir(x, oleh = 'Dasbor panitia') {
  x.hadir = false
  delete x.hadirAt
  delete x.hadirVia
  delete x.hadirJarak
  catatAbsen(x, { aksi: 'batal', via: 'panitia', oleh })
}
function tipeOf(x) {
  const d = db()
  if (d.peserta.includes(x)) return 'peserta'
  if (d.juri.includes(x)) return 'juri'
  return 'panitia'
}
function catatAbsen(x, { aksi, via, oleh = '', jarak = null, akurasi = null, ip = '' }) {
  const d = db()
  d.absensi ||= []
  d.absensi.push({ id: uid(), waktu: new Date().toISOString(), aksi, tipe: tipeOf(x), refId: x.id, nomor: x.nomor || '', nama: x.nama, via, oleh, jarak, akurasi, ip })
  if (d.absensi.length > 5000) d.absensi.splice(0, d.absensi.length - 5000)
}
const absenRow = (x) => ({ hadir: !!x.hadir, hadirAt: x.hadirAt || '', hadirVia: x.hadirVia || '' })

app.get('/api/absen', (_req, res) => {
  const d = db()
  const a = d.settings.absensi
  const peserta = d.peserta
    .slice()
    .sort((x, y) => x.nomor.localeCompare(y.nomor))
    .map((p) => ({ id: p.id, nomor: p.nomor, nama: p.nama, jk: p.jk, kategori: p.kategori, guru: guruNama(p), ...absenRow(p) }))
  const panitia = d.panitia.map((x) => ({ id: x.id, nama: x.nama, jabatan: x.jabatan, seksi: x.seksi || '', ...absenRow(x) }))
  const juri = d.juri.filter((j) => j.aktif !== false).map((j) => ({ id: j.id, nama: j.nama, bidang: j.bidang || '', ...absenRow(j) }))
  res.json({
    now: new Date().toISOString(),
    status: statusAbsen(),
    absensi: { buka: a.buka, tutup: a.tutup, lokasi: a.lokasi, radius: a.radius, lat: a.lat, lng: a.lng },
    acara: { nama: d.settings.acara.nama, tanggalTeks: d.settings.acara.tanggalTeks, alamat: d.settings.acara.alamat, mapsUrl: d.settings.acara.mapsUrl || '' },
    kategori: d.settings.kategori.map((k) => ({ kode: k.kode, nama: k.nama })),
    peserta,
    panitia,
    juri,
    version: d.version,
  })
})

/** Cek posisi saja (tanpa mencatat). Bisa dipakai kapan pun, misalnya uji coba di lokasi sebelum hari H. */
app.post('/api/absen/cek', (req, res) => {
  if (limit('absencek:' + req.ip, 120, 10 * 60 * 1000)) return bad(res, 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.', 429)
  const r = periksaLokasi(req.body)
  res.json({ ...r, status: statusAbsen(), lokasi: db().settings.absensi.lokasi })
})

app.post('/api/absen', (req, res) => {
  // Satu Wi-Fi/operator di lokasi bisa berbagi IP, jadi batasnya longgar.
  if (limit('absen:' + req.ip, 400, 10 * 60 * 1000)) return bad(res, 'Terlalu banyak percobaan dari jaringan ini. Tunggu sebentar lalu coba lagi.', 429)
  const d = db()
  const b = req.body || {}
  const st = statusAbsen()
  const a = d.settings.absensi
  const jam = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.')
  if (st === 'nonaktif') return bad(res, 'Registrasi ulang digital sedang dinonaktifkan panitia. Silakan registrasi di meja resepsionis.', 403)
  if (st === 'belum') return bad(res, `Registrasi ulang baru dibuka ${new Date(a.buka).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).replace('Minggu', 'Ahad')} pukul ${jam(a.buka)} WIB.`, 403)
  if (st === 'tutup') return bad(res, 'Registrasi ulang digital sudah ditutup. Silakan hubungi panitia di meja resepsionis.', 403)
  const tipe = ['peserta', 'panitia', 'juri'].includes(b.tipe) ? b.tipe : ''
  let x = null
  if (tipe === 'peserta') x = d.peserta.find((p) => (b.token ? p.token === b.token : p.id === b.id))
  else if (tipe === 'juri') x = d.juri.find((j) => j.aktif !== false && (b.token ? j.token === b.token : j.id === b.id))
  else if (tipe === 'panitia') {
    x = d.panitia.find((p) => p.id === b.id)
    if (!x && !b.id) {
      const nama = clean(b.nama, 80)
      if (nama.length < 3) return bad(res, 'Tulis nama lengkap Anda (minimal 3 huruf).')
      x = d.panitia.find((p) => p.nama.toLowerCase() === nama.toLowerCase())
      if (!x) {
        x = { id: uid(), nama, jabatan: clean(b.jabatan, 60) || 'Panitia', seksi: '', hp: '', tampil: false, urut: d.panitia.length, dariAbsen: true }
        d.panitia.push(x)
      }
    }
  }
  if (!x) return bad(res, tipe === 'peserta' ? 'Peserta tidak ditemukan. Silakan ke meja resepsionis.' : 'Nama tidak ditemukan di daftar.', 404)
  if (x.hadir) return res.json({ ok: true, sudah: true, nama: x.nama, nomor: x.nomor || '', waktu: x.hadirAt || '', jarak: x.hadirJarak ?? null })
  const lok = periksaLokasi(b)
  if (!lok.ok) {
    // Dicatat di log saja (tersimpan bersama perubahan berikutnya), tanpa memicu pembaruan ke semua layar.
    catatAbsen(x, { aksi: 'ditolak', via: 'lokasi', jarak: lok.jarak ?? null, akurasi: lok.akurasi ?? null, ip: req.ip })
    return res.status(403).json({ error: lok.pesan, jarak: lok.jarak ?? null, akurasi: lok.akurasi ?? null, radius: lok.radius ?? a.radius, luar: true })
  }
  x.hadir = true
  x.hadirAt = new Date().toISOString()
  x.hadirVia = 'lokasi'
  x.hadirJarak = lok.jarak
  catatAbsen(x, { aksi: 'hadir', via: 'lokasi', jarak: lok.jarak, akurasi: lok.akurasi, ip: req.ip })
  commit()
  res.json({ ok: true, sudah: false, nama: x.nama, nomor: x.nomor || '', waktu: x.hadirAt, jarak: lok.jarak })
})

// ---------- juri ----------
function juriBy(req, res) {
  const j = db().juri.find((x) => x.token === req.params.token && x.aktif !== false)
  if (!j) {
    bad(res, 'Link juri tidak berlaku. Minta link baru kepada panitia.', 404)
    return null
  }
  return j
}

app.get('/api/juri/:token', (req, res) => {
  const j = juriBy(req, res)
  if (!j) return
  const d = db()
  const list = d.peserta
    .filter((p) => j.kategori.includes(p.kategori))
    .sort((a, b) => a.nomor.localeCompare(b.nomor))
    .map((p) => {
      const mine = d.nilai.find((n) => n.pesertaId === p.id && n.juriId === j.id)
      const r = rekapPeserta(p)
      return {
        ...santriPublic(p),
        id: p.id,
        foto: p.foto || '',
        materi: p.materi,
        milikSaya: mine ? { ...mine, hasil: nilaiLembar(jenisOf(p.kategori), mine, d.settings.rules) } : null,
        jumlahJuri: r.jumlahJuri,
        nilaiAkhir: r.nilaiAkhir,
        max: r.max,
        status: r.status,
      }
    })
  j.lastSeen = new Date().toISOString()
  res.json({ juri: juriPublic(j), absen: { ...absenRow(j), status: statusAbsen() }, peserta: list, settings: publicSettings(), soal: { tahsin: !!d.dokumen['soal-tahsin'], tahfiz: !!d.dokumen['soal-tahfiz'] } })
})

app.get('/api/juri/:token/soal/:slot', (req, res) => {
  const j = juriBy(req, res)
  if (!j) return
  const slot = req.params.slot === 'tahfiz' ? 'soal-tahfiz' : 'soal-tahsin'
  const jenisJuri = new Set(j.kategori.map(jenisOf))
  if (!jenisJuri.has(slot === 'soal-tahfiz' ? 'tahfiz' : 'tahsin')) return bad(res, 'Soal ini bukan untuk kategori Anda.', 403)
  const doc = db().dokumen[slot]
  if (!doc) return bad(res, 'Soal belum diunggah panitia.', 404)
  res.set({ 'Content-Type': doc.type, 'Cache-Control': 'private, no-store' })
  res.sendFile(path.join(PRIVATE_DIR, doc.file))
})

function bacaLembar(body, jenis) {
  const R = db().settings.rules
  const counts = emptyCounts()
  for (const k of Object.keys(counts)) counts[k] = Math.min(Math.max(Math.floor(Number(body?.counts?.[k]) || 0), 0), 999)
  if (jenis === 'tahsin') counts.hafalan = 0
  const jawab = (arr, n, allowed) => Array.from({ length: n }, (_, i) => (allowed.includes(arr?.[i]) ? arr[i] : ''))
  const tajwidDetail = {}
  for (const r of TAJWID_RULES) {
    const v = Math.floor(Number(body?.tajwidDetail?.[r]) || 0)
    if (v > 0) tajwidDetail[r] = Math.min(v, 999)
  }
  const out = { counts, tajwidDetail, kode: clean(body?.kode, 4).toUpperCase(), materi: clean(body?.materi, 160), catatan: clean(body?.catatan, 600) }
  if (jenis === 'tahfiz') {
    out.p2 = jawab(body?.p2, R.tahfiz.butir, ['benar', 'sebagian', 'salah'])
    out.p3 = jawab(body?.p3, R.tahfiz.butir, ['benar', 'salah'])
    out.p4 = jawab(body?.p4, R.tahfiz.butir, ['benar', 'sebagian', 'salah'])
    out.tajwidGrade = TAJWID_GRADES.includes(body?.tajwidGrade) ? body.tajwidGrade : ''
  } else {
    out.kuis = jawab(body?.kuis, R.tahsin.kuisSoal, ['benar', 'salah'])
  }
  return out
}

app.post('/api/juri/:token/nilai', (req, res) => {
  const j = juriBy(req, res)
  if (!j) return
  const d = db()
  if (d.settings.kunciPenilaian) return bad(res, 'Penilaian sudah dikunci panitia.', 423)
  const p = d.peserta.find((x) => x.id === req.body?.pesertaId)
  if (!p) return bad(res, 'Peserta tidak ditemukan.', 404)
  if (!j.kategori.includes(p.kategori)) return bad(res, 'Anda tidak ditugaskan untuk kategori peserta ini.', 403)
  const jenis = jenisOf(p.kategori)
  const lembar = bacaLembar(req.body, jenis)
  const now = new Date().toISOString()
  let n = d.nilai.find((x) => x.pesertaId === p.id && x.juriId === j.id)
  if (!n) {
    n = { id: uid(), pesertaId: p.id, juriId: j.id, createdAt: now }
    d.nilai.push(n)
  }
  Object.assign(n, lembar, { updatedAt: now })
  if (!p.hadir) tandaiHadir(p, { via: 'juri', oleh: j.nama })
  commit()
  res.json({ ok: true, hasil: nilaiLembar(jenis, n, d.settings.rules), rekap: rekapPeserta(p) })
})

app.delete('/api/juri/:token/nilai/:pid', (req, res) => {
  const j = juriBy(req, res)
  if (!j) return
  const d = db()
  if (d.settings.kunciPenilaian) return bad(res, 'Penilaian sudah dikunci panitia.', 423)
  const i = d.nilai.findIndex((x) => x.pesertaId === req.params.pid && x.juriId === j.id)
  if (i >= 0) {
    d.nilai.splice(i, 1)
    commit()
  }
  res.json({ ok: true })
})

// ---------- panitia ----------
function admin(req, res, next) {
  const k = req.get('x-panitia-key') || req.query.key
  if (!k || k !== panitiaKey()) return bad(res, 'Kunci panitia salah.', 401)
  next()
}
app.post('/api/admin/masuk', admin, (_req, res) => res.json({ ok: true }))

app.get('/api/admin/data', admin, (_req, res) => {
  const d = db()
  const juriMap = new Map(d.juri.map((j) => [j.id, j.nama]))
  res.json({
    settings: d.settings,
    peserta: d.peserta.map((p) => ({ ...p, guruNama: guruNama(p), rekap: rekapPeserta(p), juriNama: juriPenilai(p) })),
    juri: d.juri.map((j) => ({ ...j, dinilai: d.nilai.filter((n) => n.juriId === j.id).length })),
    panitia: d.panitia,
    guru: d.guru.map((g) => ({ ...g, santri: d.peserta.filter((p) => p.guruId === g.id || p.guruNama === g.nama).length })),
    santriLca: (d.santriLca || []).map((x) => ({ ...x, terdaftar: d.peserta.some((p) => p.santriLcaId === x.id || (!p.santriLcaId && p.nama.toLowerCase() === x.nama.toLowerCase())) })),
    nilai: d.nilai.map((n) => {
      const p = d.peserta.find((x) => x.id === n.pesertaId)
      return { ...n, juri: juriMap.get(n.juriId) || '—', hasil: nilaiLembar(jenisOf(p?.kategori), n, d.settings.rules) }
    }),
    dokumen: d.dokumen,
    absensi: (d.absensi || []).slice(-300).reverse(),
    version: d.version,
  })
})

app.put('/api/admin/settings', admin, (req, res) => {
  const d = db()
  const b = req.body || {}
  const s = d.settings
  if (b.acara) for (const k of Object.keys(DEFAULT_SETTINGS.acara)) if (k in b.acara) s.acara[k] = k === 'edisi' ? Number(b.acara[k]) || s.acara.edisi : clean(String(b.acara[k] ?? ''), 200)
  for (const k of ['pendaftaranDibuka', 'tampilkanPeringkat', 'tampilkanProfilSantri', 'umumkanJuara', 'kunciPenilaian']) if (k in b) s[k] = !!b[k]
  if (b.metode === 'rata' || b.metode === 'jumlah') s.metode = b.metode
  if ('jumlahJuri' in b) s.jumlahJuri = Math.min(Math.max(Math.floor(Number(b.jumlahJuri)) || 1, 1), 9)
  if ('batasLulus' in b) s.batasLulus = Math.min(Math.max(Number(b.batasLulus) || 0, 0), 100)
  if (b.rules) {
    const num = (v, def, a, z) => Math.min(Math.max(Number.isFinite(Number(v)) ? Number(v) : def, a), z)
    for (const t of ERROR_TYPES) if (b.rules.bobot && t.id in b.rules.bobot) s.rules.bobot[t.id] = num(b.rules.bobot[t.id], 1, 0, 50)
    for (const k of Object.keys(DEFAULT_RULES.tahsin)) if (b.rules.tahsin && k in b.rules.tahsin) s.rules.tahsin[k] = num(b.rules.tahsin[k], DEFAULT_RULES.tahsin[k], 0, 1000)
    for (const k of Object.keys(DEFAULT_RULES.tahfiz)) if (b.rules.tahfiz && k in b.rules.tahfiz) s.rules.tahfiz[k] = num(b.rules.tahfiz[k], DEFAULT_RULES.tahfiz[k], 0, 1000)
  }
  for (const k of ['syarat', 'benefit', 'tataTertib']) if (Array.isArray(b[k])) s[k] = b[k].map((x) => cleanText(String(x), 400)).filter(Boolean).slice(0, 30)
  if (b.konten) {
    for (const k of ['arti', 'maksud', 'latar', 'dasar']) if (k in b.konten) s.konten[k] = cleanText(b.konten[k], 2000)
    if (Array.isArray(b.konten.tujuan)) s.konten.tujuan = b.konten.tujuan.map((x) => cleanText(String(x), 400)).filter(Boolean).slice(0, 12)
  }
  if (b.absensi) {
    const a = s.absensi
    const iso = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? new Date(Date.parse(v)).toISOString() : null)
    if ('aktif' in b.absensi) a.aktif = !!b.absensi.aktif
    if ('buka' in b.absensi) a.buka = iso(b.absensi.buka) || a.buka
    if ('tutup' in b.absensi) a.tutup = b.absensi.tutup ? iso(b.absensi.tutup) || a.tutup : ''
    if ('lat' in b.absensi && Number.isFinite(Number(b.absensi.lat)) && Math.abs(Number(b.absensi.lat)) <= 90) a.lat = Number(b.absensi.lat)
    if ('lng' in b.absensi && Number.isFinite(Number(b.absensi.lng)) && Math.abs(Number(b.absensi.lng)) <= 180) a.lng = Number(b.absensi.lng)
    if ('radius' in b.absensi) a.radius = Math.min(Math.max(Math.round(Number(b.absensi.radius)) || 150, 20), 2000)
    if ('lokasi' in b.absensi) a.lokasi = clean(b.absensi.lokasi, 80) || a.lokasi
  }
  if (Array.isArray(b.jadwal)) s.jadwal = b.jadwal.slice(0, 40).map((x) => ({ waktu: clean(x.waktu, 40), acara: clean(x.acara, 200), pj: clean(x.pj, 80), tempat: clean(x.tempat, 60) })).filter((x) => x.acara)
  if (Array.isArray(b.medsosPosts))
    s.medsosPosts = b.medsosPosts
      .slice(0, 60)
      .map((x) => ({ url: /^https?:\/\//.test(x?.url || '') ? clean(x.url, 400) : '', judul: clean(x?.judul, 160), tahun: clean(x?.tahun, 8) }))
      .filter((x) => x.url)
  if (b.donasi) {
    if (/^https?:\/\//.test(b.donasi.midtrans || '')) s.donasi.midtrans = clean(b.donasi.midtrans, 300)
    for (const k of ['waKonfirmasi', 'waNama', 'qrisNama']) if (k in b.donasi) s.donasi[k] = clean(b.donasi[k], 80)
    if (Array.isArray(b.donasi.bank)) s.donasi.bank = b.donasi.bank.slice(0, 6).map((x) => ({ nama: clean(x.nama, 40), nomor: clean(x.nomor, 40), atasNama: clean(x.atasNama, 80) })).filter((x) => x.nomor)
  }
  if (Array.isArray(b.kategori) && b.kategori.length) {
    const seen = new Set()
    const list = []
    for (const k of b.kategori) {
      const kode = clean(k.kode, 4).toUpperCase().replace(/[^A-Z]/g, '')
      if (!kode || seen.has(kode)) continue
      seen.add(kode)
      list.push({ kode, nama: clean(k.nama, 60) || kode, jenis: k.jenis === 'tahfiz' ? 'tahfiz' : 'tahsin', butuhSekolah: !!k.butuhSekolah, umum: !!k.umum, deskripsi: clean(k.deskripsi, 200) })
    }
    for (const u of new Set(d.peserta.map((p) => p.kategori))) if (!seen.has(u)) return bad(res, `Kategori ${u} masih punya peserta, tidak bisa dihapus.`)
    s.kategori = list
  }
  commit()
  res.json({ ok: true, settings: s })
})

app.post('/api/admin/peserta', admin, (req, res) => {
  const d = db()
  const b = req.body || {}
  const kat = kategoriOf(b.kategori)
  if (!kat) return bad(res, 'Kategori tidak dikenal.')
  const data = bacaPeserta({ ...b, videoViaWa: b.videoViaWa ?? true }, kat)
  if (data.nama.length < 3) return bad(res, 'Nama minimal 3 huruf.')
  const seq = d.peserta.filter((p) => p.kategori === kat.kode).reduce((m, p) => Math.max(m, Number(p.nomor.split('-')[1]) || 0), 0) + 1
  const p = { id: uid(), nomor: `${kat.kode}-${String(seq).padStart(3, '0')}`, token: token(), ...data, jk: data.jk || 'L', foto: saveFoto(b.foto, 'santri'), hadir: false, verifikasi: true, sumber: 'panitia', createdAt: new Date().toISOString() }
  d.peserta.push(p)
  commit()
  res.status(201).json(p)
})

app.put('/api/admin/peserta/:id', admin, (req, res) => {
  const d = db()
  const p = d.peserta.find((x) => x.id === req.params.id)
  if (!p) return bad(res, 'Peserta tidak ditemukan.', 404)
  const b = req.body || {}
  if ('nama' in b && clean(b.nama, 80).length < 3) return bad(res, 'Nama minimal 3 huruf.')
  if ('hp' in b && b.hp && !/^08\d{8,11}$/.test(normHp(b.hp))) return bad(res, 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.')
  if ('videoLink' in b && b.videoLink && !/^https?:\/\//.test(String(b.videoLink).trim())) return bad(res, 'Link video harus diawali http:// atau https://')
  // Pindah kategori: nomor peserta ikut berganti. Hanya boleh bila belum ada nilai.
  if ('kategori' in b && b.kategori && b.kategori !== p.kategori) {
    const kat = kategoriOf(b.kategori)
    if (!kat) return bad(res, 'Kategori tidak dikenal.')
    if (nilaiOf(p.id).length) return bad(res, 'Peserta sudah dinilai juri. Hapus nilainya dulu di tab Penilaian sebelum memindah kategori.', 409)
    const seq = d.peserta.filter((x) => x.kategori === kat.kode).reduce((m, x) => Math.max(m, Number(x.nomor.split('-')[1]) || 0), 0) + 1
    p.kategori = kat.kode
    p.nomor = `${kat.kode}-${String(seq).padStart(3, '0')}`
  }
  if ('nama' in b) p.nama = clean(b.nama, 80)
  for (const k of ['sekolah', 'majelis', 'kecamatan', 'materi', 'wali', 'alamat']) if (k in b) p[k] = clean(b[k], k === 'alamat' ? 160 : 120)
  if ('tglLahir' in b) p.tglLahir = /^\d{4}-\d{2}-\d{2}$/.test(b.tglLahir || '') ? b.tglLahir : ''
  if ('videoLink' in b) p.videoLink = /^https?:\/\//.test(String(b.videoLink || '').trim()) ? clean(b.videoLink, 300) : ''
  if ('videoViaWa' in b) p.videoViaWa = !!b.videoViaWa
  if ('guruId' in b) {
    const g = db().guru.find((x) => x.id === b.guruId)
    p.guruId = g?.id || ''
    if (g) p.guruNama = g.nama
  }
  if ('guruNama' in b && !b.guruId) {
    p.guruNama = clean(b.guruNama, 80)
    const g = d.guru.find((x) => x.nama.toLowerCase() === p.guruNama.toLowerCase())
    p.guruId = g?.id || ''
    if (g) p.guruNama = g.nama
  }
  if ('hp' in b) p.hp = normHp(b.hp)
  if ('jk' in b) p.jk = b.jk === 'P' ? 'P' : 'L'
  if ('hadir' in b && !!b.hadir !== !!p.hadir) {
    if (b.hadir) tandaiHadir(p, { via: 'panitia', oleh: 'Dasbor panitia' })
    else batalHadir(p)
  }
  for (const k of ['verifikasi', 'izinPublikasi']) if (k in b) p[k] = !!b[k]
  if (b.foto === null) {
    removeFoto(p.foto)
    p.foto = ''
  } else if (typeof b.foto === 'string' && b.foto.startsWith('data:')) {
    removeFoto(p.foto)
    p.foto = saveFoto(b.foto, 'santri')
  }
  commit()
  res.json(p)
})

app.delete('/api/admin/peserta/:id', admin, (req, res) => {
  const d = db()
  const p = d.peserta.find((x) => x.id === req.params.id)
  removeFoto(p?.foto)
  d.peserta = d.peserta.filter((x) => x.id !== req.params.id)
  d.nilai = d.nilai.filter((n) => n.pesertaId !== req.params.id)
  commit()
  res.json({ ok: true })
})

function bacaJuri(b, j = {}) {
  const kode = new Set(db().settings.kategori.map((k) => k.kode))
  if ('nama' in b) j.nama = clean(b.nama, 80) || j.nama
  if ('hp' in b) j.hp = normHp(b.hp)
  if ('bidang' in b) j.bidang = clean(b.bidang, 80)
  if ('bio' in b) j.bio = cleanText(b.bio, 800)
  for (const k of ['aktif', 'tampil']) if (k in b) j[k] = !!b[k]
  if (Array.isArray(b.kategori)) {
    const k = b.kategori.filter((x) => kode.has(x))
    if (k.length) j.kategori = k
  }
  if (b.foto === null) {
    removeFoto(j.foto)
    j.foto = ''
  } else if (typeof b.foto === 'string' && b.foto.startsWith('data:')) {
    removeFoto(j.foto)
    j.foto = saveFoto(b.foto, 'juri')
  }
  return j
}

app.post('/api/admin/juri', admin, (req, res) => {
  const b = req.body || {}
  if (clean(b.nama, 80).length < 3) return bad(res, 'Nama juri minimal 3 huruf.')
  if (!Array.isArray(b.kategori) || !b.kategori.length) return bad(res, 'Pilih minimal satu kategori untuk juri.')
  const j = bacaJuri(b, { id: uid(), token: token(), aktif: true, tampil: true, foto: '', bio: '', bidang: '', kategori: [], createdAt: new Date().toISOString() })
  if (!j.kategori.length) return bad(res, 'Kategori juri tidak dikenal.')
  db().juri.push(j)
  commit()
  res.status(201).json(j)
})

app.put('/api/admin/juri/:id', admin, (req, res) => {
  const j = db().juri.find((x) => x.id === req.params.id)
  if (!j) return bad(res, 'Juri tidak ditemukan.', 404)
  bacaJuri(req.body || {}, j)
  if (req.body?.resetToken) j.token = token()
  commit()
  res.json(j)
})

app.delete('/api/admin/juri/:id', admin, (req, res) => {
  const d = db()
  const used = d.nilai.some((n) => n.juriId === req.params.id)
  if (used && !req.query.paksa) return bad(res, 'Juri ini sudah memberi nilai. Nonaktifkan saja, atau hapus beserta nilainya.', 409)
  removeFoto(d.juri.find((x) => x.id === req.params.id)?.foto)
  d.juri = d.juri.filter((x) => x.id !== req.params.id)
  d.nilai = d.nilai.filter((n) => n.juriId !== req.params.id)
  commit()
  res.json({ ok: true })
})

app.delete('/api/admin/nilai/:id', admin, (req, res) => {
  const d = db()
  d.nilai = d.nilai.filter((n) => n.id !== req.params.id)
  commit()
  res.json({ ok: true })
})

app.post('/api/admin/panitia', admin, (req, res) => {
  const nama = clean(req.body?.nama, 80)
  if (nama.length < 2) return bad(res, 'Nama wajib diisi.')
  const x = { id: uid(), nama, jabatan: clean(req.body?.jabatan, 60) || 'Anggota', seksi: clean(req.body?.seksi, 60), hp: normHp(req.body?.hp), tampil: req.body?.tampil !== false, urut: db().panitia.length }
  db().panitia.push(x)
  commit()
  res.status(201).json(x)
})
app.put('/api/admin/panitia/:id', admin, (req, res) => {
  const x = db().panitia.find((p) => p.id === req.params.id)
  if (!x) return bad(res, 'Tidak ditemukan.', 404)
  const b = req.body || {}
  for (const k of ['nama', 'jabatan', 'seksi']) if (k in b) x[k] = clean(b[k], 80)
  if ('hp' in b) x.hp = normHp(b.hp)
  if ('tampil' in b) x.tampil = !!b.tampil
  commit()
  res.json(x)
})
app.delete('/api/admin/panitia/:id', admin, (req, res) => {
  const d = db()
  d.panitia = d.panitia.filter((p) => p.id !== req.params.id)
  commit()
  res.json({ ok: true })
})

// Guru ngaji
app.post('/api/admin/guru', admin, (req, res) => {
  const nama = clean(req.body?.nama, 80)
  if (nama.length < 2) return bad(res, 'Nama guru wajib diisi.')
  if (db().guru.some((g) => g.nama.toLowerCase() === nama.toLowerCase())) return bad(res, 'Guru dengan nama ini sudah ada.')
  const g = { id: uid(), nama, kantor: clean(req.body?.kantor, 60), majelis: clean(req.body?.majelis, 200) }
  db().guru.push(g)
  commit()
  res.status(201).json(g)
})
/** Impor banyak guru sekaligus. Satu baris per guru: Nama;Kantor;Majelis (pemisah ; , atau tab). */
app.post('/api/admin/guru/impor', admin, (req, res) => {
  const d = db()
  const lines = String(req.body?.teks || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2000)
  let tambah = 0
  let perbarui = 0
  for (const line of lines) {
    const [nama, kantor = '', majelis = ''] = line.split(/\t|;|\|/).map((x) => clean(x, 200))
    if (!nama || nama.length < 2 || /^nama$/i.test(nama)) continue
    const ada = d.guru.find((g) => g.nama.toLowerCase() === nama.toLowerCase())
    if (ada) {
      if (kantor) ada.kantor = kantor
      if (majelis) ada.majelis = majelis
      perbarui++
    } else {
      d.guru.push({ id: uid(), nama, kantor, majelis })
      tambah++
    }
  }
  commit()
  res.json({ tambah, perbarui })
})
/** Impor santri LCA: satu baris per santri, "Nama;Guru" (pemisah ; , tab, atau |). */
app.post('/api/admin/santri-lca/impor', admin, (req, res) => {
  const d = db()
  d.santriLca ||= []
  const guruBy = new Map(d.guru.map((g) => [g.nama.toLowerCase(), g]))
  const ada = new Set(d.santriLca.map((x) => (x.nama + '|' + x.guruNama).toLowerCase()))
  let tambah = 0
  for (const line of String(req.body?.teks || '').split(/\r?\n/).slice(0, 5000)) {
    const [nama, guru = ''] = line.split(/\t|;|\|/).map((x) => clean(x, 80))
    if (!nama || nama.length < 2 || /^nama$/i.test(nama)) continue
    let g = guruBy.get(guru.toLowerCase())
    if (!g && guru) {
      g = { id: uid(), nama: guru, kantor: '', majelis: '' }
      d.guru.push(g)
      guruBy.set(guru.toLowerCase(), g)
    }
    const key = (nama + '|' + (g?.nama || '')).toLowerCase()
    if (ada.has(key)) continue
    ada.add(key)
    d.santriLca.push({ id: uid(), nama, guruId: g?.id || '', guruNama: g?.nama || '', sumber: 'impor' })
    tambah++
  }
  commit()
  res.json({ tambah, total: d.santriLca.length })
})
app.delete('/api/admin/santri-lca/:id', admin, (req, res) => {
  const d = db()
  d.santriLca = (d.santriLca || []).filter((x) => x.id !== req.params.id)
  commit()
  res.json({ ok: true })
})

app.put('/api/admin/guru/:id', admin, (req, res) => {
  const g = db().guru.find((x) => x.id === req.params.id)
  if (!g) return bad(res, 'Guru tidak ditemukan.', 404)
  for (const k of ['nama', 'kantor', 'majelis']) if (k in (req.body || {})) g[k] = clean(req.body[k], 200) || g[k]
  commit()
  res.json(g)
})
app.delete('/api/admin/guru/:id', admin, (req, res) => {
  const d = db()
  d.guru = d.guru.filter((g) => g.id !== req.params.id)
  commit()
  res.json({ ok: true })
})

// Dokumen rahasia (soal untuk juri; teks MC, LPJ untuk panitia)
const SLOTS = { 'soal-tahsin': 'Soal Imtihan Tahsin', 'soal-tahfiz': 'Soal Imtihan Tahfizh', 'teks-mc': 'Teks MC Imtihan', lpj: 'LPJ Haflah Imtihan', lain: 'Dokumen lain' }
app.post('/api/admin/dokumen/:slot', admin, express.raw({ type: '*/*', limit: '25mb' }), (req, res) => {
  const slot = req.params.slot
  if (!SLOTS[slot]) return bad(res, 'Jenis dokumen tidak dikenal.')
  if (!req.body?.length) return bad(res, 'Berkas kosong.')
  const type = String(req.get('content-type') || 'application/octet-stream').split(';')[0]
  const nama = clean(decodeURIComponent(req.get('x-filename') || slot), 120)
  const ext = (nama.match(/\.([a-z0-9]{2,5})$/i)?.[1] || 'bin').toLowerCase()
  const d = db()
  if (d.dokumen[slot]) fs.rm(path.join(PRIVATE_DIR, d.dokumen[slot].file), () => {})
  const file = `${slot}-${token(6)}.${ext}`
  fs.writeFileSync(path.join(PRIVATE_DIR, file), req.body)
  d.dokumen[slot] = { file, nama, type, size: req.body.length, judul: SLOTS[slot], updatedAt: new Date().toISOString() }
  commit()
  res.json(d.dokumen[slot])
})
app.get('/api/admin/dokumen/:slot', admin, (req, res) => {
  const doc = db().dokumen[req.params.slot]
  if (!doc) return bad(res, 'Dokumen belum diunggah.', 404)
  res.set({ 'Content-Type': doc.type, 'Content-Disposition': `inline; filename="${doc.nama.replace(/"/g, '')}"`, 'Cache-Control': 'private, no-store' })
  res.sendFile(path.join(PRIVATE_DIR, doc.file))
})
app.delete('/api/admin/dokumen/:slot', admin, (req, res) => {
  const d = db()
  const doc = d.dokumen[req.params.slot]
  if (doc) fs.rm(path.join(PRIVATE_DIR, doc.file), () => {})
  delete d.dokumen[req.params.slot]
  commit()
  res.json({ ok: true })
})

// Absensi: pengaturan & penandaan manual oleh panitia (meja resepsionis)
app.put('/api/admin/absen/:tipe/:id', admin, (req, res) => {
  const d = db()
  const list = { peserta: d.peserta, panitia: d.panitia, juri: d.juri }[req.params.tipe]
  const x = list?.find((y) => y.id === req.params.id)
  if (!x) return bad(res, 'Tidak ditemukan.', 404)
  const hadir = !!req.body?.hadir
  if (hadir !== !!x.hadir) {
    if (hadir) tandaiHadir(x, { via: 'panitia', oleh: clean(req.body?.oleh, 60) || 'Dasbor panitia' })
    else batalHadir(x, clean(req.body?.oleh, 60) || 'Dasbor panitia')
    commit()
  }
  res.json({ ok: true, ...absenRow(x) })
})

app.get('/api/admin/absensi.csv', admin, (_req, res) => {
  const d = db()
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const wib = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '')
  const via = (v) => ({ lokasi: 'Mandiri (lokasi)', panitia: 'Panitia', juri: 'Dinilai juri' })[v] || ''
  const lines = [['Kelompok', 'Nomor', 'Nama', 'Keterangan', 'Hadir', 'Waktu (WIB)', 'Cara', 'Jarak (m)'].map(esc).join(',')]
  const katNama = (k) => kategoriOf(k)?.nama || k
  for (const p of d.peserta.slice().sort((a, b) => a.nomor.localeCompare(b.nomor))) lines.push(['Peserta', p.nomor, p.nama, `${katNama(p.kategori)}${guruNama(p) ? ' · ' + guruNama(p) : ''}`, p.hadir ? 'Ya' : 'Tidak', wib(p.hadirAt), via(p.hadirVia), p.hadirJarak ?? ''].map(esc).join(','))
  for (const x of d.panitia) lines.push(['Panitia', '', x.nama, [x.jabatan, x.seksi].filter(Boolean).join(' · '), x.hadir ? 'Ya' : 'Tidak', wib(x.hadirAt), via(x.hadirVia), x.hadirJarak ?? ''].map(esc).join(','))
  for (const x of d.juri.filter((j) => j.aktif !== false)) lines.push(['Juri', '', x.nama, x.bidang || '', x.hadir ? 'Ya' : 'Tidak', wib(x.hadirAt), via(x.hadirVia), x.hadirJarak ?? ''].map(esc).join(','))
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="absensi-imtihan-${d.settings.acara.edisi}.csv"` })
  res.send('﻿' + lines.join('\n'))
})

app.get('/api/admin/ekspor.csv', admin, (_req, res) => {
  const d = db()
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const head = ['Nomor', 'Nama', 'JK', 'Kategori', 'Guru ngaji', 'Majelis', 'Sekolah', 'Kecamatan', 'WhatsApp', 'Link video', 'Verifikasi', 'Hadir', 'Jumlah juri', 'Juri', 'Nilai akhir', 'Maks', 'Persen', 'Predikat', 'Tajwid', 'Lulus', 'Peringkat']
  const lines = [head.map(esc).join(',')]
  for (const k of d.settings.kategori) {
    const rk = new Map(ranking(k.kode).map((x) => [x.p.id, x.rank]))
    for (const p of d.peserta.filter((x) => x.kategori === k.kode).sort((a, b) => a.nomor.localeCompare(b.nomor))) {
      const r = rekapPeserta(p)
      lines.push([p.nomor, p.nama, p.jk, k.nama, guruNama(p), p.majelis, p.sekolah, p.kecamatan, p.hp, p.videoLink || (p.videoViaWa ? 'via WhatsApp' : ''), p.verifikasi ? 'Ya' : 'Belum', p.hadir ? 'Ya' : 'Tidak', r.jumlahJuri, juriPenilai(p).join(', '), r.jumlahJuri ? r.nilaiAkhir : '', r.max, r.jumlahJuri ? r.persen : '', r.predikat || '', r.tajwidGrade || '', r.lulus == null ? '' : r.lulus ? 'Ya' : 'Tidak', rk.get(p.id) || ''].map(esc).join(','))
    }
  }
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="rekap-imtihan-${d.settings.acara.edisi}.csv"` })
  res.send('﻿' + lines.join('\n'))
})

app.use('/api', (_req, res) => bad(res, 'Alamat API tidak dikenal.', 404))

// ---------- tampilan ----------
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, { index: false, maxAge: '7d', setHeaders: (res, f) => f.endsWith('.html') && res.setHeader('Cache-Control', 'no-cache') }))
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(DIST, 'index.html'))
  })
} else {
  app.get('/', (_req, res) => res.send('Jalankan "npm run build" terlebih dahulu.'))
}

const server = app.listen(PORT, () => {
  console.log(`\n  Web Imtihan LCA berjalan di http://localhost:${PORT}`)
  console.log(`  Data: ${dataFile}`)
  if (process.env.PANITIA_KEY) console.log('  Kunci panitia: diambil dari variabel PANITIA_KEY')
  else console.log(`  Kunci panitia: ${panitiaKey()}  (atur PANITIA_KEY agar tetap)`)
  console.log(`  Dasbor panitia: /panitia#k=<kunci>\n`)
})
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    try {
      flush()
    } catch {}
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 1500).unref()
  })
}
