export const STATUS_PENGAJUAN_KERINGANAN = ['menunggu_persetujuan', 'disetujui', 'ditolak'] as const
export type StatusPengajuanKeringanan = (typeof STATUS_PENGAJUAN_KERINGANAN)[number]

export type PengajuanKeringanan = {
  id: string
  nis: string
  namaSiswa: string
  kelas: string
  unit: string
  nominalTunggakan: number
  kesanggupanBayar: string
  alasanPengajuan: string
  jenisKegiatan: string
  mekanismePelunasan: string
  nominalAngsuran: number
  nomorSurat: string
  tanggalRencanaLunas: string
  namaWaliMurid: string
  noWaAktif: string
  alasanBelumLunas: string
  nominalCicilanPascaAsas: string
  nominalCicilanAngka: number
  rencanaPenyelesaian: string
  statusPersetujuan: StatusPengajuanKeringanan
  nomorSuratRekomendasi: string
  catatanKeputusan: string
  dibuatPada: string
  diperbaruiPada: string
  diputuskanPada: string
  suratResmiIsi: string
  suratResmiDikirimPada: string
}

export function normalisasiStatusPengajuan(nilai: unknown): StatusPengajuanKeringanan | null {
  const teks = String(nilai || '').trim().toLowerCase()
  if (teks === 'pending' || teks === 'menunggu_persetujuan') return 'menunggu_persetujuan'
  if (teks === 'disetujui' || teks === 'diterima' || teks === 'telah disetujui') return 'disetujui'
  if (teks === 'ditolak') return 'ditolak'
  return null
}

export function labelStatusPengajuanKeringanan(status: StatusPengajuanKeringanan) {
  if (status === 'menunggu_persetujuan') return 'Menunggu persetujuan kepala sekolah'
  if (status === 'disetujui') return 'Disetujui / Diterima'
  return 'Pengajuan ditolak'
}

/** Catatan penolakan dari Kepala Sekolah (`catatan_kepsek` / `catatan_keputusan` di Supabase). */
export function teksAlasanPenolakanPengajuan(pengajuan: Pick<PengajuanKeringanan, 'catatanKeputusan'>) {
  return String(pengajuan.catatanKeputusan || '').trim()
}

export const OPSI_CICILAN_PASCA_ASAS = [
  'Belum melakukan pembayaran.',
  'Rp100.000.',
  'Rp200.000.',
  'Rp300.000.',
  'Rp500.000.',
  'Rp750.000.',
  'Rp1.000.000.',
] as const

export const OPSI_CICILAN_NOMINAL_LAINNYA = 'Nominal lainnya:' as const

export type OpsiCicilanPascaAsas = (typeof OPSI_CICILAN_PASCA_ASAS)[number] | typeof OPSI_CICILAN_NOMINAL_LAINNYA

/** Peta eksplisit opsi C → angka bersih untuk kolom `numeric` di Supabase. */
const ANGKA_CICILAN_DARI_OPSI: Record<(typeof OPSI_CICILAN_PASCA_ASAS)[number], number> = {
  'Belum melakukan pembayaran.': 0,
  'Rp100.000.': 100_000,
  'Rp200.000.': 200_000,
  'Rp300.000.': 300_000,
  'Rp500.000.': 500_000,
  'Rp750.000.': 750_000,
  'Rp1.000.000.': 1_000_000,
}

/** Parse pilihan cicilan pasca ASAS ke angka (`0` = belum bayar). `null` jika tidak valid. */
export function angkaNominalCicilanPascaAsas(pilihan: string, nominalLainnya?: string): number | null {
  const mentah = String(pilihan || '').trim()
  if (!mentah) return null
  if (mentah === OPSI_CICILAN_NOMINAL_LAINNYA) {
    const digit = String(nominalLainnya || '').replace(/\D/g, '')
    if (!digit) return null
    const angka = Number(digit)
    return Number.isFinite(angka) && angka > 0 ? angka : null
  }
  if (mentah in ANGKA_CICILAN_DARI_OPSI) {
    return ANGKA_CICILAN_DARI_OPSI[mentah as keyof typeof ANGKA_CICILAN_DARI_OPSI]
  }
  const angka = Number(mentah.replace(/\D/g, ''))
  return Number.isFinite(angka) ? angka : null
}

export function labelNominalCicilanPascaAsas(pilihan: string, nominalLainnya?: string) {
  const mentah = String(pilihan || '').trim()
  if (!mentah) return ''
  if (mentah === OPSI_CICILAN_NOMINAL_LAINNYA) {
    const angka = angkaNominalCicilanPascaAsas(mentah, nominalLainnya)
    return angka != null && angka > 0 ? `Nominal lainnya: ${rupiahKeringanan(angka)}` : ''
  }
  if (mentah in ANGKA_CICILAN_DARI_OPSI) return mentah
  const angka = angkaNominalCicilanPascaAsas(mentah, nominalLainnya)
  return angka != null ? rupiahKeringanan(angka) : mentah
}

export function rupiahKeringanan(nilai: number) {
  const angka = Number(nilai)
  if (!Number.isFinite(angka)) return 'Rp0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka)
}

/** Normalisasi tunggakan ke angka (sama dengan `Belum terbayar` / Total Tunggakan di UI). */
export function angkaTunggakanAktif(...sumber: unknown[]): number {
  for (const nilai of sumber) {
    const angka = angkaTunggakanDariNilai(nilai)
    if (angka > 0) return angka
  }
  return 0
}

function angkaTunggakanDariNilai(nilai: unknown): number {
  if (nilai == null || nilai === '') return 0
  if (typeof nilai === 'number' && Number.isFinite(nilai)) return Math.round(nilai)
  if (typeof nilai === 'bigint') return Math.round(Number(nilai))
  if (typeof nilai === 'string') {
    const teks = nilai.trim()
    if (!teks) return 0
    const bersih = teks.replace(/[^\d,.-]/g, '')
    if (!bersih) return 0
    const normal = bersih.includes(',')
      ? bersih.replace(/\./g, '').replace(',', '.')
      : bersih.replace(/\./g, '')
    const hasil = Number(normal)
    return Number.isFinite(hasil) ? Math.round(hasil) : 0
  }
  return 0
}

export function judulPertanyaanCicilan(namaSiswa: string) {
  const nama = String(namaSiswa || '').trim() || 'ananda'
  return `Berapa nominal cicilan administrasi ${nama} yang telah Bapak/Ibu bayarkan setelah pelaksanaan ASAS sampai saat pengisian formulir ini?`
}

export function nominalDariPilihanCicilan(pilihan: string, nominalLainnya?: string) {
  const label = labelNominalCicilanPascaAsas(pilihan, nominalLainnya)
  const angka = angkaNominalCicilanPascaAsas(pilihan, nominalLainnya)
  return { label, angka: angka ?? NaN }
}

export function validasiFormAjukanKegiatan(input: {
  jenisKegiatan: string
  namaWaliMurid: string
  noWaAktif: string
  alasanBelumLunas: string
  pilihanCicilan: string
  nominalCicilanLainnya: string
  rencanaPenyelesaian: string
}) {
  if (!String(input.jenisKegiatan || '').trim()) return 'Jenis kegiatan / keperluan wajib dipilih.'
  if (String(input.namaWaliMurid || '').trim().length < 3) return 'Nama wali murid wajib diisi.'
  const wa = String(input.noWaAktif || '').replace(/\D/g, '')
  if (wa.length < 8 || wa.length > 15) return 'Nomor WhatsApp aktif wajib diisi (8–15 digit).'
  if (String(input.alasanBelumLunas || '').trim().length < 10) {
    return 'Alasan belum dapat menyelesaikan administrasi wajib diisi.'
  }
  if (!String(input.pilihanCicilan || '').trim()) return 'Nominal cicilan pasca ASAS wajib dipilih.'
  const cicilan = nominalDariPilihanCicilan(input.pilihanCicilan, input.nominalCicilanLainnya)
  if (input.pilihanCicilan === OPSI_CICILAN_NOMINAL_LAINNYA && !(cicilan.angka > 0)) {
    return 'Nominal lainnya wajib diisi.'
  }
  if (!cicilan.label) return 'Pilihan nominal cicilan tidak valid.'
  if (!String(input.rencanaPenyelesaian || '').trim()) {
    return 'Rencana penyelesaian sisa kewajiban administrasi wajib diisi.'
  }
  return null
}

export const JENIS_KEGIATAN_PENGAJUAN = [
  'ASTS I',
  'Pengambilan rapor ASTS I',
  'ASAS',
  'Pengambilan rapor ASAS',
  'ASTS II',
  'Pengambilan rapor ASTS II',
  'ASAT',
  'Pengambilan rapor ASAT',
] as const

/** Satu-satunya jenis kegiatan yang dapat diajukan dari Portal Wali (opsi lain tetap tampil, nonaktif). */
export const JENIS_KEGIATAN_AKTIF_PENGAJUAN = 'Pengambilan rapor ASAS' as const

export const MEKANISME_PELUNASAN = ['Cash / Tunai', 'Mengangsur tiap bulan'] as const

export type JenisKegiatanPengajuan = (typeof JENIS_KEGIATAN_PENGAJUAN)[number]
export type MekanismePelunasan = (typeof MEKANISME_PELUNASAN)[number]

function kunciJenisKegiatan(jenis?: string) {
  return String(jenis || '').trim().toLowerCase()
}

/** Tombol ajukan tampil bila masih ada tunggakan AMPS (`ringkas.belumTerbayar`). */
export function bolehTampilTombolAjukanKegiatan(input: {
  belumTerbayar: number
  errorKeuangan?: string | null
  yatim?: boolean
}) {
  if (input.yatim) return false
  if (input.errorKeuangan) return false
  return input.belumTerbayar > 0
}

export function pengajuanKegiatanMasihAktif(status: StatusPengajuanKeringanan) {
  return status === 'menunggu_persetujuan' || status === 'disetujui'
}

/** Riwayat yang belum ditolak untuk jenis kegiatan sama — cegah pengajuan ganda. */
export function jenisKegiatanSudahDiajukan(daftar: PengajuanKeringanan[], jenis: string) {
  const kunci = kunciJenisKegiatan(jenis)
  if (!kunci) return null
  return (
    daftar.find(
      (item) =>
        kunciJenisKegiatan(item.jenisKegiatan) === kunci && pengajuanKegiatanMasihAktif(item.statusPersetujuan),
    ) ?? null
  )
}

export function labelOpsiJenisKegiatan(opsi: JenisKegiatanPengajuan, daftar: PengajuanKeringanan[]) {
  const ada = jenisKegiatanSudahDiajukan(daftar, opsi)
  if (!ada) {
    if (kunciJenisKegiatan(opsi) !== kunciJenisKegiatan(JENIS_KEGIATAN_AKTIF_PENGAJUAN)) {
      return `${opsi} — Sementara tidak tersedia`
    }
    return opsi
  }
  return `${opsi} — Sudah diajukan (${labelStatusPengajuanKeringanan(ada.statusPersetujuan)})`
}

export function jenisKegiatanDapatDipilih(daftar: PengajuanKeringanan[]) {
  return !jenisKegiatanSudahDiajukan(daftar, JENIS_KEGIATAN_AKTIF_PENGAJUAN)
}

export function opsiJenisKegiatanTerdisable(opsi: JenisKegiatanPengajuan, daftar: PengajuanKeringanan[]) {
  if (jenisKegiatanSudahDiajukan(daftar, opsi)) return true
  return kunciJenisKegiatan(opsi) !== kunciJenisKegiatan(JENIS_KEGIATAN_AKTIF_PENGAJUAN)
}

export function pengambilanRaporAsas(jenis?: string | null) {
  return kunciJenisKegiatan(jenis) === kunciJenisKegiatan(JENIS_KEGIATAN_AKTIF_PENGAJUAN)
}

function urutTerbaru(daftar: PengajuanKeringanan[]) {
  return [...daftar].sort((a, b) => b.dibuatPada.localeCompare(a.dibuatPada))
}

/** Pengajuan utama untuk kotak Permohonan Rekomendasi (prioritas Pengambilan rapor ASAS terbaru). */
export function pengajuanUtamaUntukTampilan(daftar: PengajuanKeringanan[]) {
  const asas = urutTerbaru(daftar.filter((item) => pengambilanRaporAsas(item.jenisKegiatan)))
  if (asas[0]) return asas[0]
  return urutTerbaru(daftar)[0]
}

function terkaitPengambilanRaporAsas(jenis?: string | null) {
  const kunci = kunciJenisKegiatan(jenis)
  return pengambilanRaporAsas(jenis) || kunci === 'asas' || /pengambilan\s+rapor/.test(kunci)
}

/** Riwayat Pengambilan rapor ASAS (termasuk pengajuan ASAS pada NIS yang sama), terbaru dulu. */
export function riwayatPengambilanRaporAsas(daftar: PengajuanKeringanan[], kecualiId?: string) {
  return urutTerbaru(daftar.filter((item) => terkaitPengambilanRaporAsas(item.jenisKegiatan))).filter(
    (item) => !kecualiId || item.id !== kecualiId,
  )
}

export function ringkasIsianRekomendasi(item: PengajuanKeringanan) {
  const cicilanLabel = item.nominalCicilanPascaAsas.trim()
  const cicilan =
    cicilanLabel ||
    (item.nominalCicilanAngka > 0
      ? rupiahKeringanan(item.nominalCicilanAngka)
      : item.nominalAngsuran > 0
        ? rupiahKeringanan(item.nominalAngsuran)
        : '—')
  const alasan = (item.alasanBelumLunas || item.alasanPengajuan).replace(/^\[[^\]]+\]\s*/, '').trim() || '—'
  const target = item.rencanaPenyelesaian.trim() || formatTanggalKeringanan(item.tanggalRencanaLunas) || '—'
  return {
    tanggal: formatTanggalKeringanan(item.dibuatPada) || '—',
    jenis: item.jenisKegiatan.trim() || '—',
    tunggakan: rupiahKeringanan(item.nominalTunggakan),
    cicilan,
    alasan,
    target,
  }
}

export function judulPengajuanKegiatan(jenis?: string) {
  const nama = String(jenis || '').trim()
  if (!nama) return 'Permohonan Rekomendasi'
  if (nama.toLowerCase() === 'pengambilan rapor asas') {
    return 'Permohonan Rekomendasi Pengambilan Rapor'
  }
  return `Permohonan Rekomendasi ${nama}`
}

export function labelMekanismePelunasan(pengajuan: Pick<PengajuanKeringanan, 'mekanismePelunasan' | 'nominalAngsuran' | 'kesanggupanBayar'>) {
  const teks = `${pengajuan.mekanismePelunasan} ${pengajuan.kesanggupanBayar}`.toLowerCase()
  if (pengajuan.nominalAngsuran > 0 || /angsur/.test(teks)) {
    return pengajuan.nominalAngsuran > 0
      ? `Mengangsur tiap bulan · ${rupiahKeringanan(pengajuan.nominalAngsuran)}`
      : 'Mengangsur tiap bulan'
  }
  return 'Cash / Tunai'
}

export function tanggalLokalJakarta(offsetHari = 0) {
  const hariIni = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  if (offsetHari === 0) return hariIni
  const [tahun, bulan, tanggal] = hariIni.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1, tanggal + offsetHari)).toISOString().slice(0, 10)
}

export function statusDisetujuiKegiatan(_jenis?: string) {
  return 'Disetujui / Diterima'
}

export function keteranganPelunasanPengajuan(pengajuan: Pick<PengajuanKeringanan, 'nominalTunggakan' | 'nominalAngsuran' | 'mekanismePelunasan' | 'tanggalRencanaLunas'>) {
  const tunggakan = rupiahKeringanan(pengajuan.nominalTunggakan)
  const mengangsur = pengajuan.nominalAngsuran > 0 || /angsur/i.test(pengajuan.mekanismePelunasan)
  if (mengangsur && pengajuan.nominalAngsuran > 0) {
    return `Sesuai dengan pernyataan yang dibuat, tunggakan sebesar ${tunggakan} akan diangsur setiap bulan sebesar ${rupiahKeringanan(pengajuan.nominalAngsuran)}`
  }
  const tanggal = formatTanggalKeringanan(pengajuan.tanggalRencanaLunas) || 'tanggal yang direncanakan'
  return `Sesuai dengan pernyataan yang dibuat, tunggakan sebesar ${tunggakan} akan dilunasi secara tunai pada tanggal ${tanggal}`
}

export const KLAUSUL_SURAT_KERINGANAN_WAJIB =
  'Surat pernyataan ini dibuat dalam keadaan sadar dan tanpa paksaan dari pihak mana pun.'

export function formatTanggalKeringanan(iso?: string) {
  if (!iso) return ''
  const saat = new Date(iso)
  if (Number.isNaN(saat.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(saat)
}

export type ToneStatusKeringanan = 'amber' | 'emerald' | 'sky' | 'rose'

export type RingkasanStatusKeringanan = {
  tone: ToneStatusKeringanan
  judul: string
  deskripsi: string
  labelStatus: string
}

/** Teks notice/banner status pengajuan keringanan (Keuangan & Beranda). */
export function ringkasanStatusKeringanan(pengajuan: PengajuanKeringanan): RingkasanStatusKeringanan {
  const judul = judulPengajuanKegiatan(pengajuan.jenisKegiatan)

  if (pengajuan.statusPersetujuan === 'menunggu_persetujuan') {
    return {
      tone: 'amber',
      labelStatus: 'Menunggu persetujuan kepala sekolah',
      judul,
      deskripsi: 'Pengajuan telah dikirim dan sedang menunggu persetujuan Kepala Sekolah.',
    }
  }

  if (pengajuan.statusPersetujuan === 'ditolak') {
    const alasan = teksAlasanPenolakanPengajuan(pengajuan)
    return {
      tone: 'rose',
      labelStatus: 'Pengajuan ditolak',
      judul,
      deskripsi: alasan
        ? `Alasan penolakan: ${alasan}`
        : 'Pengajuan tidak disetujui. Anda dapat mengajukan permohonan kembali dari halaman Keuangan jika diperlukan.',
    }
  }

  return {
    tone: 'emerald',
    labelStatus: statusDisetujuiKegiatan(pengajuan.jenisKegiatan),
    judul,
    deskripsi: keteranganPelunasanPengajuan(pengajuan),
  }
}

export function kelasToneKeringanan(tone: ToneStatusKeringanan) {
  switch (tone) {
    case 'emerald':
      return 'border-2 border-green-500 bg-green-100 text-green-950'
    case 'sky':
      return 'border-2 border-sky-400 bg-sky-50 text-sky-950'
    case 'rose':
      return 'border-2 border-red-500 bg-red-100 text-red-950'
    default:
      return 'border-2 border-yellow-500 bg-yellow-100 text-yellow-950'
  }
}

/** Badge status riwayat pengajuan (kuning / merah / hijau). */
export function kelasBadgeStatusPengajuan(status: StatusPengajuanKeringanan) {
  if (status === 'disetujui') return 'bg-green-500 text-white ring-2 ring-green-600/50'
  if (status === 'ditolak') return 'bg-red-500 text-white ring-2 ring-red-600/50'
  return 'bg-yellow-400 text-yellow-950 ring-2 ring-yellow-500/60'
}