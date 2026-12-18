export type ErrorId = 'huruf' | 'harakat' | 'mad' | 'tajwid'
export type Counts = { huruf: number; harakat: number; mad: number; tajwid: number; hafalan: number }
export type Weights = Record<ErrorId, number>
export type Jawab = '' | 'benar' | 'sebagian' | 'salah'
export interface Rules {
  bobot: Weights
  tahsin: { bacaanMax: number; bacaanMin: number; kuisSoal: number; kuisPoin: number }
  tahfiz: { p1Max: number; p1Min: number; p1Potong: number; butir: number; poinButir: number; poinSebagian: number }
}
export interface Sheet { counts: Counts; kuis?: Jawab[]; p2?: Jawab[]; p3?: Jawab[]; p4?: Jawab[]; tajwidGrade?: string; tajwidDetail: Record<string, number> }
export interface ErrorType { id: ErrorId; label: string; title: string; desc: string; contoh: string[] }
export interface Predikat { min: number; label: string; arti: string }
export interface NilaiLembar { total: number; max: number; persen: number; rincian: Record<string, number>; tajwidGrade?: string }
export interface Rekap {
  jumlahJuri: number
  butuhJuri: number
  status: 'belum' | 'proses' | 'final'
  nilaiAkhir: number
  rataRata: number
  max: number
  persen: number
  predikat: string | null
  predikatArti: string | null
  lulus: boolean | null
  rincianRata: Record<string, number>
  rataKesalahan: Counts
  tajwidDetail: Record<string, number>
  tajwidGrade: string | null
  gradeRank: number
  potonganRata: number
}
export const ERROR_TYPES: ErrorType[]
export const TAJWID_RULES: string[]
export const DEFAULT_WEIGHTS: Weights
export const DEFAULT_RULES: Rules
export const TAHFIZ_POIN: { id: string; label: string; desc: string; opsi?: Jawab[]; sebagianLabel?: string }[]
export const TAJWID_GRADES: string[]
export const PREDIKAT: Predikat[]
export function emptyCounts(): Counts
export function emptySheet(jenis: string, rules?: Rules): Sheet
export function potongan(counts: Partial<Counts>, weights?: Weights): number
export function saranTajwid(n: number): string
export function nilaiLembar(jenis: string, sheet: Partial<Sheet>, rules?: Rules): NilaiLembar
export function predikat(persen: number): Predikat
export function rekap(jenis: string, list: Partial<Sheet>[], settings?: { rules?: Rules; metode?: 'rata' | 'jumlah'; jumlahJuri?: number; batasLulus?: number }): Rekap
