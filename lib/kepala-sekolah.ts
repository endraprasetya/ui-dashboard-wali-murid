/** Pejabat kepala sekolah resmi (sinkron dengan Portal Guru). */
export const KEPALA_SEKOLAH = {
  nama: 'Sri Sunarko Utomo, S.Pd',
  niy: '19780520201307208',
} as const

export const KEPALA_SURAT_RESMI = {
  nama: `${KEPALA_SEKOLAH.nama}.`,
  niy: KEPALA_SEKOLAH.niy,
} as const