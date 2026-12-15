'use server'

import { revalidatePath, updateTag } from 'next/cache'
import {
  ajukanKeringanan,
  muatPengajuanUntukNis,
  nisUntukKeringanan,
  pengajuanTerbaru,
  simpanSuratResmiKeringanan,
  type PengajuanKeringanan,
} from '@/lib/pengajuan-keringanan'
import { draftSuratResmiKeringanan } from '@/lib/surat-resmi-keringanan'
import { angkaTunggakanAktif, JENIS_KEGIATAN_AKTIF_PENGAJUAN } from '@/lib/pengajuan-keringanan-tampilan'
import { ambilKeuanganAmpss } from '@/lib/ampss'
import { muatSiswaUnit } from '@/lib/isolasi-kueri'
import { getSession } from '@/lib/session'
import { isStudentId } from '@/lib/student-id'

export async function muatKeringananSiswaLogin(): Promise<{ pengajuan: PengajuanKeringanan | null; galat: string | null }> {
  const session = await getSession()
  if (!session || !isStudentId(session.idSiswa)) return { pengajuan: null, galat: 'Sesi tidak valid.' }

  const siswa = await muatSiswaUnit(session.idSiswa)
  if (!siswa) return { pengajuan: null, galat: null }

  try {
    const daftar = await muatPengajuanUntukNis([siswa.nis, siswa.idSiswa, session.idSiswa], siswa.unit)
    return { pengajuan: pengajuanTerbaru(daftar, siswa.nis, siswa.idSiswa, session.idSiswa) ?? null, galat: null }
  } catch {
    return { pengajuan: null, galat: 'Pengajuan keringanan belum dapat dimuat.' }
  }
}

export async function kirimPengajuanKeringanan(input: {
  jenisKegiatan: string
  nominalTunggakan: number
  namaWaliMurid: string
  noWaAktif: string
  alasanBelumLunas: string
  pilihanCicilan: string
  nominalCicilanLainnya?: string
  rencanaPenyelesaian: string
}): Promise<{ error: string | null; pengajuan: PengajuanKeringanan | null }> {
  const session = await getSession()
  if (!session || !isStudentId(session.idSiswa)) return { error: 'Sesi berakhir. Silakan masuk lagi.', pengajuan: null }

  const siswa = await muatSiswaUnit(session.idSiswa)
  if (!siswa) return { error: 'Data siswa tidak dikenali.', pengajuan: null }
  if (String(input.jenisKegiatan || '').trim() !== JENIS_KEGIATAN_AKTIF_PENGAJUAN) {
    return { error: 'Saat ini hanya pengajuan Pengambilan rapor ASAS yang dapat diajukan.', pengajuan: null }
  }

  const keuangan = await ambilKeuanganAmpss(siswa.idSiswa, siswa.nis)
  if (keuangan.yatim) {
    return { error: 'Pengajuan tidak tersedia untuk ananda yatim (tagihan ditanggung yayasan).', pengajuan: null }
  }
  const nominalTunggakan = Math.max(
    angkaTunggakanAktif(keuangan.ringkas.belumTerbayar),
    angkaTunggakanAktif(input.nominalTunggakan),
  )
  if (!(nominalTunggakan > 0)) {
    const pesan = keuangan.error
      ? `${keuangan.error} Tunggakan tidak terbaca; muat ulang halaman Keuangan lalu coba lagi.`
      : 'Pengajuan hanya untuk ananda yang masih memiliki tunggakan.'
    return { error: pesan, pengajuan: null }
  }

  try {
    const pengajuan = await ajukanKeringanan({
      nis: nisUntukKeringanan(siswa.nis, siswa.idSiswa),
      namaSiswa: siswa.nama,
      kelas: siswa.kelas,
      unit: siswa.unit,
      nominalTunggakan,
      jenisKegiatan: input.jenisKegiatan,
      namaWaliMurid: input.namaWaliMurid,
      noWaAktif: input.noWaAktif,
      alasanBelumLunas: input.alasanBelumLunas,
      pilihanCicilan: input.pilihanCicilan,
      nominalCicilanLainnya: input.nominalCicilanLainnya,
      rencanaPenyelesaian: input.rencanaPenyelesaian,
    })
    updateTag(`wali:${session.idSiswa}`)
    revalidatePath('/')
    revalidatePath('/keuangan')
    return { error: null, pengajuan }
  } catch (cause) {
    const pesan = cause instanceof Error ? cause.message : 'Pengajuan belum dapat dikirim.'
    return { error: pesan, pengajuan: null }
  }
}

export async function kirimSuratResmiKeringanan(input: {
  idPengajuan: string
  namaWali: string
  pernyataanTambahan?: string
  setujuKlausul: boolean
}): Promise<{ error: string | null }> {
  const session = await getSession()
  if (!session || !isStudentId(session.idSiswa)) return { error: 'Sesi berakhir. Silakan masuk lagi.' }
  if (!input.setujuKlausul) return { error: 'Anda harus menyetujui pernyataan wajib pada surat.' }

  const siswa = await muatSiswaUnit(session.idSiswa)
  if (!siswa) return { error: 'Data siswa tidak dikenali.' }

  try {
    const daftar = await muatPengajuanUntukNis([siswa.nis, siswa.idSiswa, session.idSiswa], siswa.unit)
    const pengajuan = pengajuanTerbaru(daftar, siswa.nis, siswa.idSiswa, session.idSiswa)
    if (!pengajuan || pengajuan.id !== input.idPengajuan) {
      return { error: 'Pengajuan tidak dikenali.' }
    }
    if (pengajuan.statusPersetujuan !== 'disetujui') {
      return { error: 'Pengajuan belum disetujui Kepala Sekolah.' }
    }
    if (pengajuan.suratResmiDikirimPada) {
      return { error: 'Surat resmi sudah dikirim sebelumnya.' }
    }

    const isi = draftSuratResmiKeringanan(pengajuan, input.namaWali, input.pernyataanTambahan)
    await simpanSuratResmiKeringanan(pengajuan.id, siswa.nis || session.idSiswa, isi)
    updateTag(`wali:${session.idSiswa}`)
    revalidatePath('/')
    revalidatePath('/keuangan')
    return { error: null }
  } catch (cause) {
    const pesan = cause instanceof Error ? cause.message : 'Surat resmi belum dapat dikirim.'
    return { error: pesan }
  }
}