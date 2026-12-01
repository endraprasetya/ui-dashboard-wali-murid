import { bannerDalamRentangWib } from '@/lib/waktu-wib-banner'

/** Banner syarat pengambilan rapor (ASAS): aktif dalam rentang WIB berikut. */
export const AWAL_PENGINGAT_RAPOR_WIB = '2026-12-06T00:01:00+07:00'
export const AKHIR_PENGINGAT_RAPOR_WIB = '2026-12-19T23:59:59+07:00'

/** Redaksi banner — sesuai sumber, tanpa ubahan kata. */
export const PEMBUKA_PENGINGAT_RAPOR_ASAS =
  'pada saat pengambilan rapor akan ada pemberitahuan syarat pengambilan rapor yang mana yaitu :'

export const SYARAT_PENGAMBILAN_RAPOR_ASAS = [
  'Lunas SPP sd Desember 2026',
  'Lunas Biaya ASAS I sebesar Rp 50.000',
  'Lunas Biaya Catering sd November 2026',
  'Lunas Biaya Ekstrakurikuler',
  'Pembayaran Daftar Ulang PSB minimal 60% (siswa kelas 1)',
  'Lunas Biaya PSB (siswa kelas 2 sampai 6)',
  'Lunas Buku Semester I',
] as const

export const JUDUL_BAGIAN_TUNGGAKAN_RAPOR_ASAS = 'Dan bagi :'

export const DAFTAR_TUNGGAKAN_RAPOR_KEPSEK = [
  'siswa kelas 1 yang mempunyai tunggakan PSB lebih dari 40% dan Tunggakan Rp 1.000.000 ke atas',
  'siswa kelas 2 hingga 6 yang masih memiliki tunggakan PSB dan Tunggakan Rp 1.000.000 ke atas',
] as const

export const KALIMAT_PENGAMBILAN_RAPOR_KEPSEK = 'maka pengambilan rapor melalui Kepala Sekolah'

export const PENUTUP_PENGINGAT_RAPOR_ASAS =
  'Kami berharap Bapak/Ibu bisa meluangkan waktu dalam pengambilan rapor akhir semester ganjil Ananda dan berkomunikasi dengan wali kelas mengenai perkembangan Ananda.'

export function pengingatRaporAktif(sekarang = new Date()) {
  return bannerDalamRentangWib(sekarang, {
    awal: AWAL_PENGINGAT_RAPOR_WIB,
    akhir: AKHIR_PENGINGAT_RAPOR_WIB,
  })
}