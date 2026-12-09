import { bannerDalamRentangWib } from '@/lib/waktu-wib-banner'

/** Banner syarat pengambilan rapor (ASAS): aktif dalam rentang WIB berikut. */
export const AWAL_PENGINGAT_RAPOR_WIB = '2026-12-06T00:01:00+07:00'
export const AKHIR_PENGINGAT_RAPOR_WIB = '2026-12-19T23:59:59+07:00'

export const PEMBUKA_PENGINGAT_RAPOR_ASAS =
  'A. Syarat Pengambilan Rapor Semester Ganjil Tahun Ajaran 2026/2027 :'

export const SYARAT_PENGAMBILAN_RAPOR_ASAS = [
  'Lunas SPP sd Desember 2026',
  'Lunas Biaya ASAS I sebesar Rp 50.000',
  'Lunas Biaya Catering sd November 2026',
  'Lunas Biaya Ekstrakurikuler',
  'Pembayaran Daftar Ulang PSB minimal 60% (siswa kelas 1)',
  'Lunas Biaya PSB (siswa kelas 2 sampai 6)',
  'Lunas Buku Semester I',
] as const

/** Ketentuan tambahan di bawah daftar syarat 1–7 (nomor tampilan 2. dan 3.). */
export const KETENTUAN_TAMBAHAN_PENGAMBILAN_RAPOR = [
  {
    nomor: 'B.',
    teks: 'Bagi wali murid yang belum dapat melunasi seluruh kewajiban administrasi, wajib mengajukan permohonan rekomendasi pengambilan rapor melalui Portal Wali Murid pada menu Permohonan Rekomendasi Pengambilan Rapor paling lambat Kamis, 17 Desember 2026.',
  },
  {
    nomor: 'C.',
    teks: 'Pengambilan rapor bagi wali murid yang masih memiliki tunggakan hanya dapat dilayani setelah mendapatkan persetujuan/rekomendasi dari pihak sekolah.',
  },
] as const

export function pengingatRaporAktif(sekarang = new Date()) {
  return bannerDalamRentangWib(sekarang, {
    awal: AWAL_PENGINGAT_RAPOR_WIB,
    akhir: AKHIR_PENGINGAT_RAPOR_WIB,
  })
}