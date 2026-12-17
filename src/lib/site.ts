export const DRIVE_FOLDER = 'https://drive.google.com/drive/folders/1k8aVQinjLqwOy_C2pjDtQqOVDIzvnik7'
export const DRIVE_PHOTOS = 'https://drive.google.com/drive/folders/1f5PvfSdjlJZmO-x-1bJz7pMs_qdZqVkI'
export const DRIVE_VIDEOS = 'https://drive.google.com/drive/folders/1bYTdW7CB-2r2L2qRkOZ1htfKFwEE1u0M'
export const PORTAL_URL = 'https://cerdaslca.org'

export const fullImage = (id: string, w = 2000) => `https://lh3.googleusercontent.com/d/${id}=w${w}`
export const driveView = (id: string) => `https://drive.google.com/file/d/${id}/view`
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`

export function shareUrl() {
  if (typeof window !== 'undefined' && /^https?:/.test(window.location.protocol)) {
    return window.location.href.split('#')[0]
  }
  return PORTAL_URL
}
export const SHARE_TITLE = "Haflah Imtihan Ke-8 · Lembaga Cerdas Al-Qur'an"
export const SHARE_TEXT =
  "Haflah Imtihan Ke-8 Lembaga Cerdas Al-Qur'an\nAhad, 20 Desember 2026 · Kancab 2 LCA Katapang\n\"Generasi Al-Qur'an Milenial, Generasi Pilihan Handal\"\n\nPendaftaran, jadwal, dewan juri, dan nilai langsung:"
export const DONASI_URL = '/donasi'
