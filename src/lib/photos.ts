import { photos, type Photo } from '@/data/media'
const map = new Map(photos.map((p) => [p.key, p]))
export const byKey = (k: string): Photo => {
  const p = map.get(k)
  if (!p) throw new Error('Foto tidak ditemukan: ' + k)
  return p
}
