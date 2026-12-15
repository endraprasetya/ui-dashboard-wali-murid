import 'server-only'

import { unstable_noStore as noStore } from 'next/cache'
import {
  JENIS_KEGIATAN_AKTIF_PENGAJUAN,
  JENIS_KEGIATAN_PENGAJUAN,
  normalisasiStatusPengajuan,
  angkaNominalCicilanPascaAsas,
  angkaTunggakanAktif,
  labelNominalCicilanPascaAsas,
  rupiahKeringanan,
  validasiFormAjukanKegiatan,
  type PengajuanKeringanan,
  type StatusPengajuanKeringanan,
} from '@/lib/pengajuan-keringanan-tampilan'
import { normalisasiNoWa, validasiNoWa } from '@/lib/pengaduan-wali-shared'
import { unitLogin, unitSama } from '@/lib/unit-isolasi'
import { getSupabase } from '@/lib/supabase'

export type { PengajuanKeringanan, StatusPengajuanKeringanan } from '@/lib/pengajuan-keringanan-tampilan'

const TABEL = 'tabel_pengajuan_keringanan'
const KOLOM_INTI =
  'id,dibuat_pada,unit,nis,nama_siswa,kelas,nominal_tunggakan,nomor_surat,kesanggupan_bayar,tanggal_rencana_lunas,alasan_pengajuan,jenis_kegiatan,mekanisme_pelunasan,nominal_angsuran,status_persetujuan,catatan_kepsek,catatan_keputusan,tanggal_persetujuan,nomor_surat_rekomendasi,surat_resmi_isi,surat_resmi_dikirim_pada,nama_wali_murid,no_wa_aktif,alasan_belum_lunas,nominal_cicilan_pasca_asas,nominal_cicilan_angka,rencana_penyelesaian'
const KOLOM_BACA = `${KOLOM_INTI},diputuskan_pada`

const KOLOM_BALIK_INSERT =
  'id,unit,nis,nama_siswa,kelas,nominal_tunggakan,kesanggupan_bayar,tanggal_rencana_lunas,alasan_pengajuan,status_persetujuan,jenis_kegiatan,mekanisme_pelunasan,nominal_angsuran,dibuat_pada'

const KOLOM_SURAT =
  'id,unit,nis,nama_siswa,kelas,nominal_tunggakan,kesanggupan_bayar,tanggal_rencana_lunas,alasan_pengajuan,status_persetujuan,surat_resmi_isi,surat_resmi_dikirim_pada,dibuat_pada'

function angkaNis(nilai: string) {
  return String(nilai || '').replace(/\D/g, '')
}

export function unitKeringanan(unit?: string | null) {
  const mentah = unitLogin(unit) || String(unit ?? '').trim()
  if (!mentah) return ''
  const k = mentah.toLowerCase()
  if (k.includes('kartasura')) return 'Kartasura'
  if (k.includes('cepogo')) return 'Cepogo'
  if (k.includes('nogosari')) return 'Nogosari'
  return mentah
}

export function nisUntukKeringanan(nis?: string, idSiswa?: string) {
  const dariNis = angkaNis(String(nis || ''))
  if (dariNis.length >= 3) return dariNis
  const dariId = angkaNis(String(idSiswa || ''))
  if (dariId.length >= 3) return dariId
  return String(nis || idSiswa || '').trim()
}

function mekanismeDariTeks(nilai: string, nominalAngsuran = 0) {
  const teks = nilai.toLowerCase()
  if (nominalAngsuran > 0 || /angsur/.test(teks)) return 'Mengangsur tiap bulan'
  if (/cash|tunai/.test(teks)) return 'Cash / Tunai'
  return String(nilai || '').trim()
}

function petakan(row: Record<string, unknown>): PengajuanKeringanan | null {
  const status = normalisasiStatusPengajuan(row.status_persetujuan) || 'menunggu_persetujuan'
  const nis = String(row.nis || '').trim()
  if (!nis) return null
  const nominalAngsuran = Number(row.nominal_angsuran) || 0
  const alasanPengajuan = String(row.alasan_pengajuan || '')
  const jenisDariAlasan = /^\[([^\]]+)\]/.exec(alasanPengajuan)?.[1] || ''
  return {
    id: String(row.id || ''),
    nis,
    namaSiswa: String(row.nama_siswa || ''),
    kelas: String(row.kelas || ''),
    unit: String(row.unit || ''),
    nominalTunggakan: Number(row.nominal_tunggakan) || 0,
    kesanggupanBayar: String(row.kesanggupan_bayar || ''),
    alasanPengajuan,
    jenisKegiatan: String(row.jenis_kegiatan || jenisDariAlasan || ''),
    mekanismePelunasan: mekanismeDariTeks(String(row.mekanisme_pelunasan || row.kesanggupan_bayar || alasanPengajuan || ''), nominalAngsuran),
    nominalAngsuran,
    namaWaliMurid: String(row.nama_wali_murid || ''),
    noWaAktif: String(row.no_wa_aktif || ''),
    alasanBelumLunas: String(row.alasan_belum_lunas || alasanPengajuan || ''),
    nominalCicilanPascaAsas: String(row.nominal_cicilan_pasca_asas || ''),
    nominalCicilanAngka: Number(row.nominal_cicilan_angka) || 0,
    rencanaPenyelesaian: String(row.rencana_penyelesaian || ''),
    nomorSurat: String(row.nomor_surat || ''),
    tanggalRencanaLunas: String(row.tanggal_rencana_lunas || ''),
    statusPersetujuan: status,
    nomorSuratRekomendasi: String(row.nomor_surat_rekomendasi || ''),
    catatanKeputusan: String(row.catatan_kepsek || row.catatan_keputusan || ''),
    suratResmiIsi: String(row.surat_resmi_isi || ''),
    suratResmiDikirimPada: String(row.surat_resmi_dikirim_pada || ''),
    dibuatPada: String(row.dibuat_pada || ''),
    diperbaruiPada: String(row.diperbarui_pada || ''),
    diputuskanPada: String(row.tanggal_persetujuan || row.diputuskan_pada || ''),
  }
}

function isoDariTanggalJakarta(tanggal: string) {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tanggal || '').trim())
  if (!cocok) return ''
  const iso = `${cocok[1]}-${cocok[2]}-${cocok[3]}T23:59:00+07:00`
  const ms = Date.parse(iso)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : ''
}

function nisSama(kiri: string, kanan: string) {
  const a = angkaNis(kiri)
  const b = angkaNis(kanan)
  return Boolean(a && b && a === b)
}

function kolomTidakAda(pesan: string) {
  return /column|schema cache|could not find/i.test(pesan)
}

/** Baris tanpa unit tetap milik NIS yang sudah disaring. Unit terisi harus sama (case-insensitive). */
function barisPengajuanMilikUnit(unitBaris: unknown, unitNorm: string) {
  if (!unitNorm) return true
  const baris = String(unitBaris ?? '').trim()
  if (!baris) return true
  return unitSama(baris, unitNorm)
}

export function pengajuanTerbaru(daftar: PengajuanKeringanan[], ...kunci: string[]) {
  if (daftar.length === 0) return undefined
  const cocok = daftar.filter((item) => kunci.some((nilai) => nisSama(item.nis, nilai)))
  const sumber = cocok.length > 0 ? cocok : daftar
  return [...sumber].sort((a, b) => b.dibuatPada.localeCompare(a.dibuatPada))[0]
}

export async function muatPengajuanUntukNis(nis: string[], unit?: string | null): Promise<PengajuanKeringanan[]> {
  noStore()
  const unik = [...new Set(nis.flatMap((nilai) => [String(nilai || '').trim(), angkaNis(nilai)]).filter(Boolean))]
  const digitDiminta = [...new Set(unik.map((nilai) => angkaNis(nilai)).filter((nilai) => nilai.length >= 3))]
  if (unik.length === 0) return []

  const unitNorm = unitKeringanan(unit)
  const supabase = getSupabase()

  const tarik = async (kolom: string, longgar: boolean) => {
    let qb = supabase.from(TABEL).select(kolom).order('dibuat_pada', { ascending: false }).limit(30)
    if (longgar && digitDiminta.length > 0) {
      const atau = digitDiminta.map((nilai) => `nis.ilike.%${nilai}%`).join(',')
      qb = qb.or(atau)
    } else {
      qb = qb.in('nis', unik)
    }
    return qb
  }

  const namaKolomHilang = (pesan: string) =>
    /column (?:[\w."]+\.)?(\w+) does not exist/i.exec(pesan)?.[1] ||
    /could not find the '(\w+)' column/i.exec(pesan)?.[1] ||
    ''

  const tarikAman = async (longgar: boolean) => {
    let kolom = KOLOM_BACA.split(',')
    let hasil = await tarik(kolom.join(','), longgar)
    for (let langkah = 0; hasil.error && kolomTidakAda(hasil.error.message) && langkah < 8; langkah += 1) {
      const hilang = namaKolomHilang(hasil.error.message)
      if (!hilang || !kolom.includes(hilang)) break
      kolom = kolom.filter((nama) => nama !== hilang)
      hasil = await tarik(kolom.join(','), longgar)
    }
    return hasil
  }

  let { data, error } = await tarikAman(false)
  if (!error && (data || []).length === 0 && digitDiminta.length > 0) {
    const longgar = await tarikAman(true)
    if (!longgar.error) {
      data = longgar.data
      error = null
    }
  }

  if (error) {
    console.error('pengajuan keringanan muat', error.message)
    return []
  }

  return (data || [])
    .map((row) => petakan(row as Record<string, unknown>))
    .filter((row): row is PengajuanKeringanan => Boolean(row))
    .filter((row) => digitDiminta.length === 0 || digitDiminta.some((nilai) => nisSama(row.nis, nilai)))
    .filter((row) => barisPengajuanMilikUnit(row.unit, unitNorm))
}

export async function ajukanKeringanan(input: {
  nis: string
  namaSiswa: string
  kelas: string
  unit: string
  nominalTunggakan: number
  jenisKegiatan: string
  namaWaliMurid: string
  noWaAktif: string
  alasanBelumLunas: string
  pilihanCicilan: string
  nominalCicilanLainnya?: string
  rencanaPenyelesaian: string
}) {
  const nis = nisUntukKeringanan(input.nis)
  const namaSiswa = String(input.namaSiswa || '').trim()
  const unit = unitKeringanan(input.unit)
  const kelas = String(input.kelas || '').trim()
  const nominalTunggakan = angkaTunggakanAktif(input.nominalTunggakan)
  const jenisKegiatan = String(input.jenisKegiatan || '').trim()
  const namaWaliMurid = String(input.namaWaliMurid || '').trim()
  const galatForm = validasiFormAjukanKegiatan({
    jenisKegiatan,
    namaWaliMurid,
    noWaAktif: input.noWaAktif,
    alasanBelumLunas: input.alasanBelumLunas,
    pilihanCicilan: input.pilihanCicilan,
    nominalCicilanLainnya: input.nominalCicilanLainnya || '',
    rencanaPenyelesaian: input.rencanaPenyelesaian,
  })
  if (galatForm) throw new Error(galatForm)
  const galatWa = validasiNoWa(input.noWaAktif)
  if (galatWa) throw new Error(galatWa)
  const noWaAktif = normalisasiNoWa(input.noWaAktif)
  const alasanBelumLunas = String(input.alasanBelumLunas || '').trim()
  const rencanaPenyelesaian = String(input.rencanaPenyelesaian || '').trim()
  const labelCicilan = labelNominalCicilanPascaAsas(input.pilihanCicilan, input.nominalCicilanLainnya)
  const angkaCicilan = angkaNominalCicilanPascaAsas(input.pilihanCicilan, input.nominalCicilanLainnya)
  if (angkaCicilan === null || !Number.isFinite(angkaCicilan) || angkaCicilan < 0) {
    throw new Error('Pilihan nominal cicilan pasca ASAS tidak valid.')
  }
  const nominalCicilanAngka = Math.round(angkaCicilan)
  const tanggalRencanaLunas = isoDariTanggalJakarta(rencanaPenyelesaian) || isoDariTanggalJakarta(rencanaPenyelesaian.slice(0, 10))
  const rencana = tanggalRencanaLunas ? new Date(tanggalRencanaLunas) : new Date(Date.now() + 7 * 86400000)
  const alasan = alasanBelumLunas

  if (!nis || nis.length < 3) throw new Error('NIS siswa belum terbaca. Lengkapi data siswa terlebih dahulu.')
  if (!namaSiswa) throw new Error('Nama siswa belum terbaca.')
  if (!unit) throw new Error('Unit ananda belum terbaca.')
  if (!(nominalTunggakan > 0)) throw new Error('Pengajuan hanya untuk ananda yang masih memiliki tunggakan.')
  if (jenisKegiatan !== JENIS_KEGIATAN_AKTIF_PENGAJUAN) {
    throw new Error('Saat ini hanya pengajuan Pengambilan rapor ASAS yang dapat diajukan.')
  }
  if (!(JENIS_KEGIATAN_PENGAJUAN as readonly string[]).includes(jenisKegiatan)) {
    throw new Error('Jenis kegiatan / keperluan wajib dipilih.')
  }

  const sudah = await muatPengajuanUntukNis([nis], unit)
  const kunciJenis = jenisKegiatan.trim().toLowerCase()
  const duplikat = sudah.find((item) => {
    const sama = String(item.jenisKegiatan || '').trim().toLowerCase() === kunciJenis
    return sama && item.statusPersetujuan !== 'ditolak'
  })
  if (duplikat) {
    throw new Error(`Pengajuan untuk ${jenisKegiatan} sudah pernah diajukan.`)
  }

  const barisLengkap = {
    unit,
    nis,
    nama_siswa: namaSiswa,
    kelas,
    nominal_tunggakan: nominalTunggakan,
    jenis_kegiatan: jenisKegiatan,
    mekanisme_pelunasan: labelCicilan,
    nominal_angsuran: nominalCicilanAngka,
    kesanggupan_bayar: String(nominalCicilanAngka),
    tanggal_rencana_lunas: rencana.toISOString(),
    alasan_pengajuan: alasan.slice(0, 2000),
    nama_wali_murid: namaWaliMurid.slice(0, 200),
    no_wa_aktif: noWaAktif.slice(0, 20),
    alasan_belum_lunas: alasanBelumLunas.slice(0, 2000),
    nominal_cicilan_pasca_asas: labelCicilan.slice(0, 200),
    nominal_cicilan_angka: nominalCicilanAngka,
    rencana_penyelesaian: rencanaPenyelesaian.slice(0, 500),
    status_persetujuan: 'menunggu_persetujuan' as const,
  }

  const supabase = getSupabase()
  const lengkap = await supabase.from(TABEL).insert([barisLengkap]).select('id').single()
  if (lengkap.error && /column|schema cache|could not find/i.test(lengkap.error.message || '')) {
    throw new Error(
      `${lengkap.error.message} Jalankan supabase/migrations/20261208_pengajuan_kegiatan_form_wali.sql di SQL Editor Supabase (kolom nama_wali_murid, no_wa_aktif, alasan_belum_lunas, nominal_cicilan_pasca_asas, nominal_cicilan_angka, rencana_penyelesaian), lalu ajukan lagi.`,
    )
  }
  const data = lengkap.data
  const error = lengkap.error

  if (error) throw new Error(error.message)

  const hasil = petakan((data || {}) as Record<string, unknown>)
  if (hasil) {
    return {
      ...hasil,
      jenisKegiatan: hasil.jenisKegiatan || jenisKegiatan,
      mekanismePelunasan: hasil.mekanismePelunasan || labelCicilan,
      nominalAngsuran: hasil.nominalAngsuran || nominalCicilanAngka,
    }
  }
  return {
    id: String((data as { id?: unknown } | null)?.id || ''),
    nis,
    namaSiswa,
    kelas,
    unit,
    nominalTunggakan,
    kesanggupanBayar: String(nominalCicilanAngka),
    alasanPengajuan: alasan,
    jenisKegiatan,
    mekanismePelunasan: labelCicilan,
    nominalAngsuran: nominalCicilanAngka,
    nomorSurat: '-',
    tanggalRencanaLunas: rencana.toISOString(),
    statusPersetujuan: 'menunggu_persetujuan',
    namaWaliMurid,
    noWaAktif,
    alasanBelumLunas,
    nominalCicilanPascaAsas: labelCicilan,
    nominalCicilanAngka: nominalCicilanAngka,
    rencanaPenyelesaian,
    nomorSuratRekomendasi: '',
    catatanKeputusan: '',
    suratResmiIsi: '',
    suratResmiDikirimPada: '',
    dibuatPada: new Date().toISOString(),
    diperbaruiPada: '',
    diputuskanPada: '',
  }
}

export async function simpanSuratResmiKeringanan(
  idPengajuan: string,
  nis: string,
  isiSurat: string,
): Promise<PengajuanKeringanan> {
  const id = String(idPengajuan || '').trim()
  const nisSimpan = nisUntukKeringanan(nis)
  if (!id || !nisSimpan) throw new Error('Pengajuan tidak dikenali.')

  const supabase = getSupabase()
  const { data: ada, error: galatBaca } = await supabase.from(TABEL).select(KOLOM_SURAT).eq('id', id).maybeSingle()
  if (galatBaca) throw new Error(galatBaca.message)
  const baris = ada as Record<string, unknown> | null
  if (!baris) throw new Error('Pengajuan tidak ditemukan.')
  if (!nisSama(String(baris.nis || ''), nisSimpan)) throw new Error('Pengajuan tidak dikenali.')
  const statusDisetujui =
    normalisasiStatusPengajuan(baris.status_persetujuan) === 'disetujui'
  if (!statusDisetujui) {
    throw new Error('Surat resmi hanya dapat dilengkapi setelah pengajuan disetujui Kepala Sekolah.')
  }
  if (String(baris.surat_resmi_dikirim_pada || '').trim()) {
    throw new Error('Surat resmi untuk pengajuan ini sudah dikirim.')
  }

  const teks = String(isiSurat || '').trim()
  if (teks.length < 40) throw new Error('Isi surat resmi belum lengkap.')

  const { data, error } = await supabase
    .from(TABEL)
    .update({
      surat_resmi_isi: teks.slice(0, 8000),
      surat_resmi_dikirim_pada: new Date().toISOString(),
    })
    .eq('id', id)
    .in('status_persetujuan', ['disetujui', 'Disetujui'])
    .select(KOLOM_SURAT)
    .single()

  if (error) throw new Error(error.message)
  const hasil = petakan(data as Record<string, unknown>)
  if (!hasil) throw new Error('Surat resmi tersimpan, tetapi balasan database belum dapat dibaca.')
  return hasil
}