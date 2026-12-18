// Logika penilaian Imtihan LCA — dipakai server dan tampilan (juri, peserta, simulator).
// Mengacu pada Format Penilaian Imtihan Tahsin & Tahfizh LCA (Desember 2025).

export const ERROR_TYPES = [
  { id: 'huruf', label: 'Huruf', title: 'Kesalahan huruf (makhraj)', desc: 'Makhraj dan sifat huruf tidak tepat, atau huruf tertukar.', contoh: ['ح dibaca ه', 'ق dibaca ك', 'ث dibaca س', 'ع dibaca ء'] },
  { id: 'harakat', label: 'Tanda baca', title: 'Kesalahan tanda baca', desc: 'Harakat, tanwin, sukun, atau tasydid dibaca keliru.', contoh: ['dhammah dibaca fathah', 'tanwin dibaca biasa', 'tasydid tidak ditekan'] },
  { id: 'mad', label: 'Panjang pendek', title: 'Kesalahan panjang pendek', desc: 'Mad thabi’i dipendekkan, atau bacaan pendek dipanjangkan.', contoh: ['قَالَ dibaca قَلَ', 'رَبِّ dibaca رَابِّ', 'mad 2 harakat dibaca 1'] },
  { id: 'tajwid', label: 'Hukum tajwid', title: 'Kesalahan hukum tajwid', desc: 'Dengung, peleburan, pantulan, panjang mad far’i, tebal-tipis, atau waqaf tidak diterapkan.', contoh: ['ghunnah hilang', 'idgham tidak dilebur', 'mad wajib tidak 4–5 harakat'] },
]

export const TAJWID_RULES = ['Izhar', 'Idgham', 'Iqlab', 'Ikhfa', 'Ghunnah', 'Mim sukun', 'Qalqalah', 'Mad wajib/jaiz', 'Mad lazim/‘aridh', 'Tafkhim–tarqiq', 'Lam jalalah', 'Waqaf & ibtida']

export const DEFAULT_WEIGHTS = { huruf: 1, harakat: 1, mad: 1, tajwid: 2 }

/** Aturan bawaan, bisa diubah panitia. */
export const DEFAULT_RULES = {
  bobot: { ...DEFAULT_WEIGHTS },
  tahsin: { bacaanMax: 90, bacaanMin: 70, kuisSoal: 5, kuisPoin: 20 },
  tahfiz: { p1Max: 10, p1Min: 5, p1Potong: 1, butir: 3, poinButir: 10, poinSebagian: 5 },
}

/** Soal Tahfizh (sesuai format): 4 poin. */
export const TAHFIZ_POIN = [
  { id: 'p1', label: 'Poin 1 · Membaca surat', desc: 'Bacakan surat sesuai kode. Nilai 5–10, berkurang bila hafalan tidak lancar.' },
  { id: 'p2', label: 'Poin 2 · Melanjutkan ayat', desc: '3 soal. Salah/tidak bisa −10, tidak sempurna −5.', opsi: ['benar', 'sebagian', 'salah'], sebagianLabel: 'Tidak sempurna' },
  { id: 'p3', label: 'Poin 3 · Menebak nama surat', desc: '3 soal. Salah/tidak bisa −10.', opsi: ['benar', 'salah'] },
  { id: 'p4', label: 'Poin 4 · Menyebut surat & 3 ayat pertama', desc: '3 soal. Salah −10, tahu suratnya saja −5.', opsi: ['benar', 'sebagian', 'salah'], sebagianLabel: 'Tahu suratnya saja' },
]

export const TAJWID_GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-']
const GRADE_RANK = Object.fromEntries(TAJWID_GRADES.map((g, i) => [g, TAJWID_GRADES.length - i]))

export const PREDIKAT = [
  { min: 90, label: 'Mumtaz', arti: 'Istimewa' },
  { min: 80, label: 'Jayyid Jiddan', arti: 'Sangat baik' },
  { min: 70, label: 'Jayyid', arti: 'Baik' },
  { min: 60, label: 'Maqbul', arti: 'Cukup' },
  { min: 0, label: 'Perlu bimbingan', arti: 'Terus berlatih' },
]

const r2 = (n) => Math.round(n * 100) / 100
const clamp = (v, a, b) => Math.min(Math.max(v, a), b)

export function emptyCounts() {
  return { huruf: 0, harakat: 0, mad: 0, tajwid: 0, hafalan: 0 }
}

export function emptySheet(jenis, rules = DEFAULT_RULES) {
  if (jenis === 'tahfiz') return { counts: emptyCounts(), p2: Array(rules.tahfiz.butir).fill(''), p3: Array(rules.tahfiz.butir).fill(''), p4: Array(rules.tahfiz.butir).fill(''), tajwidGrade: '', tajwidDetail: {} }
  return { counts: emptyCounts(), kuis: Array(rules.tahsin.kuisSoal).fill(''), tajwidDetail: {} }
}

export function potongan(counts, weights = DEFAULT_WEIGHTS) {
  let p = 0
  for (const t of ERROR_TYPES) p += (Number(counts?.[t.id]) || 0) * (Number(weights?.[t.id]) || 0)
  return r2(p)
}

/** Saran nilai tajwid dari jumlah kesalahan tajwid (dipakai juri Tahfizh sebagai acuan). */
export function saranTajwid(n) {
  const e = Number(n) || 0
  return e === 0 ? 'A+' : e <= 1 ? 'A' : e <= 2 ? 'A-' : e <= 3 ? 'B+' : e <= 4 ? 'B' : e <= 5 ? 'B-' : e <= 6 ? 'C+' : e <= 8 ? 'C' : 'C-'
}

/** Nilai satu lembar penilaian juri. */
export function nilaiLembar(jenis, sheet, rules = DEFAULT_RULES) {
  const R = { ...DEFAULT_RULES, ...rules, tahsin: { ...DEFAULT_RULES.tahsin, ...(rules?.tahsin || {}) }, tahfiz: { ...DEFAULT_RULES.tahfiz, ...(rules?.tahfiz || {}) }, bobot: { ...DEFAULT_WEIGHTS, ...(rules?.bobot || {}) } }
  const s = sheet || {}
  if (jenis === 'tahfiz') {
    const T = R.tahfiz
    const p1 = clamp(T.p1Max - (Number(s.counts?.hafalan) || 0) * T.p1Potong, T.p1Min, T.p1Max)
    const butir = (arr, sebagian) => (arr || []).slice(0, T.butir).reduce((a, v) => a + (v === 'benar' ? T.poinButir : v === 'sebagian' && sebagian ? T.poinSebagian : 0), 0)
    const p2 = butir(s.p2, true)
    const p3 = butir(s.p3, false)
    const p4 = butir(s.p4, true)
    const max = T.p1Max + 3 * T.butir * T.poinButir
    const total = r2(p1 + p2 + p3 + p4)
    return { total, max, persen: r2((total / max) * 100), rincian: { p1, p2, p3, p4 }, tajwidGrade: s.tajwidGrade || saranTajwid(s.counts?.tajwid) }
  }
  const T = R.tahsin
  const pot = potongan(s.counts, R.bobot)
  const bacaan = r2(clamp(T.bacaanMax - pot, T.bacaanMin, T.bacaanMax))
  const benar = (s.kuis || []).slice(0, T.kuisSoal).filter((v) => v === 'benar').length
  const kuis = benar * T.kuisPoin
  const max = T.bacaanMax + T.kuisSoal * T.kuisPoin
  const total = r2(bacaan + kuis)
  return { total, max, persen: r2((total / max) * 100), rincian: { bacaan, kuis, potongan: pot, kuisBenar: benar } }
}

export function predikat(persen) {
  return PREDIKAT.find((p) => persen >= p.min) ?? PREDIKAT[PREDIKAT.length - 1]
}

/**
 * Rekap nilai seorang peserta dari seluruh lembar juri.
 * settings: { rules, metode: 'rata'|'jumlah', jumlahJuri, batasLulus }
 */
export function rekap(jenis, list, settings) {
  const rules = settings?.rules ?? DEFAULT_RULES
  const n = list.length
  const lembar = list.map((v) => nilaiLembar(jenis, v, rules))
  const totalCounts = emptyCounts()
  const tajwidDetail = {}
  for (const v of list) {
    for (const k of Object.keys(totalCounts)) totalCounts[k] += Number(v.counts?.[k]) || 0
    for (const [k, c] of Object.entries(v.tajwidDetail || {})) tajwidDetail[k] = (tajwidDetail[k] || 0) + (Number(c) || 0)
  }
  const sum = lembar.reduce((a, b) => a + b.total, 0)
  const rata = n ? r2(sum / n) : 0
  const max = lembar[0]?.max ?? nilaiLembar(jenis, emptySheet(jenis, rules), rules).max
  const persen = n ? r2((rata / max) * 100) : 0
  const nilaiAkhir = settings?.metode === 'jumlah' ? r2(sum) : rata
  const butuh = Math.max(1, Number(settings?.jumlahJuri) || 1)
  const status = n === 0 ? 'belum' : n >= butuh ? 'final' : 'proses'
  const p = predikat(persen)
  const rataKesalahan = emptyCounts()
  for (const k of Object.keys(rataKesalahan)) rataKesalahan[k] = n ? Math.round((totalCounts[k] / n) * 10) / 10 : 0
  const grades = lembar.map((l) => l.tajwidGrade).filter(Boolean)
  const gradeRank = grades.length ? grades.reduce((a, g) => a + (GRADE_RANK[g] || 0), 0) / grades.length : 0
  const rincianRata = {}
  for (const l of lembar) for (const [k, v] of Object.entries(l.rincian)) rincianRata[k] = (rincianRata[k] || 0) + v / n
  for (const k of Object.keys(rincianRata)) rincianRata[k] = r2(rincianRata[k])
  return {
    jumlahJuri: n,
    butuhJuri: butuh,
    status,
    nilaiAkhir,
    rataRata: rata,
    max,
    persen,
    predikat: n ? p.label : null,
    predikatArti: n ? p.arti : null,
    lulus: n ? persen >= (Number(settings?.batasLulus) || 0) : null,
    rincianRata,
    rataKesalahan,
    tajwidDetail,
    tajwidGrade: grades.length ? TAJWID_GRADES[TAJWID_GRADES.length - Math.round(gradeRank)] || grades[0] : null,
    gradeRank,
    potonganRata: n ? r2(list.reduce((a, v) => a + potongan(v.counts, rules.bobot), 0) / n) : 0,
  }
}
