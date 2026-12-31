export const photos = [
  [2,'Para penerima penghargaan bersama keluarga di panggung Imtihan'],
  [8,'Santri membaca Al-Qur’an di hadapan penguji'],
  [6,'Penguji menyimak bacaan santri'],
  [7,'Peserta ujian membaca dengan mikrofon'],
  [1,'Penyerahan piagam dan piala'],
  [3,'Santri berpeci menerima piagam dan piala'],
  [4,'Santri berkerudung biru muda menunjukkan piagam dan piala'],
  [5,'Santri berkalung medali berfoto bersama pendamping'],
] as const
export const image = (n:number,large=false) => `/media/imtihan-8/${large?'besar':'pratinjau'}/imtihan-0${n}.webp`
