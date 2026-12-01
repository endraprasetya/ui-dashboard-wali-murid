/**
 * Jadwal banner Portal Wali: batas waktu string ISO eksplisit +07:00 (WIB).
 * Perbandingan memakai timestamp absolut agar konsisten di seluruh zona waktu perangkat.
 */
export type BatasJadwalBannerWib = {
  awal?: string
  akhir?: string
}

export function bannerDalamRentangWib(sekarang = new Date(), batas: BatasJadwalBannerWib) {
  const t = sekarang.getTime()
  if (batas.awal && t < Date.parse(batas.awal)) return false
  if (batas.akhir && t > Date.parse(batas.akhir)) return false
  return true
}

/** Untuk pemeriksaan di server/klien tanpa window (uji unit). */
export function waktuMsDariWib(isoWib: string) {
  return Date.parse(isoWib)
}