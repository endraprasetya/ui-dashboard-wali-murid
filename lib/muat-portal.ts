import 'server-only'

import { redirect } from 'next/navigation'
import { cacheBagian } from '@/lib/cache-portal'
import { RIWAYAT_PER_HALAMAN, RIWAYAT_RINGKAS_BERANDA } from '@/lib/portal-egress'
import { getDataDiriSiswa, type HasilDataDiri } from '@/lib/data-diri'
import { getNotifikasiWali, type ButirNotifikasi } from '@/lib/notifikasi-wali'
import { muatRekapanUjianSiswa } from '@/lib/rekapan-qiroah-wali'
import {
  dashboardKosong,
  getAbsensi,
  getInfoUjian,
  getJurnal,
  getQiroah,
  getStudent,
  getTahfidz,
  getTertib,
  type DashboardData,
} from '@/lib/queries'
import { clearSession, getSession } from '@/lib/session'

const diriKosong: HasilDataDiri = { data: null, error: null, kurang: [] }

export type BagianPortal =
  | 'beranda'
  | 'tahfidz'
  | 'qiroah'
  | 'jurnal'
  | 'absensi'
  | 'tertib'
  | 'profil'
  | 'keuangan'
  | 'pengumuman'
  | 'artikel'
  | 'pengaduan'

const sukses = (hasil: { error: string | null }) => hasil.error == null

export type OpsiMuatPortal = {
  /** Halaman riwayat (1-based) untuk tab tahfidz/qiroah. */
  halRiwayat?: number
}

export async function muatPortal(
  bagian: BagianPortal = 'beranda',
  opsi?: OpsiMuatPortal,
): Promise<{
  dashboard: DashboardData
  diri: HasilDataDiri
  gagal: string | null
  notifikasi: ButirNotifikasi[]
}> {
  const session = await getSession()
  if (!session) redirect('/login')

  const id = session.idSiswa
  const [studentResult, notifikasiHasil] = await Promise.all([
    cacheBagian(id, 'siswa', () => getStudent(id), (hasil) => hasil.error == null && hasil.data != null),
    cacheBagian(id, 'notifikasi', () => getNotifikasiWali(id), sukses),
  ])

  if (!studentResult.data) {
    if (!studentResult.error) {
      await clearSession()
      redirect('/login')
    }
    return {
      dashboard: dashboardKosong(null, studentResult.error),
      diri: diriKosong,
      gagal: studentResult.error,
      notifikasi: notifikasiHasil.item,
    }
  }

  const student = studentResult.data
  const dashboard = dashboardKosong(student)

  async function lampirkanRekapanUjian() {
    const rekapan = await cacheBagian(
      id,
      'rekapan-ujian',
      () =>
        muatRekapanUjianSiswa(id, student.unit, {
          nama: student.name,
          kelas: student.kelas,
          unit: student.unit,
          nis: student.nis,
        }),
      (hasil) => hasil.error == null,
    )
    dashboard.rekapanUjian = rekapan.rows
    dashboard.rekapanUjianError = rekapan.error
  }

  const hal = Math.max(1, opsi?.halRiwayat ?? 1)
  const offsetRiwayat = (hal - 1) * RIWAYAT_PER_HALAMAN

  if (bagian === 'beranda') {
    const [tahfidz, qiroah, jurnal, absensi, tertib, infoUjian, diri] = await Promise.all([
      cacheBagian(
        id,
        'tahfidz-ringkas',
        () => getTahfidz(id, student.unit, { limit: RIWAYAT_RINGKAS_BERANDA, hitungTotal: true }),
        sukses,
      ),
      cacheBagian(
        id,
        'qiroah-ringkas',
        () => getQiroah(id, student.unit, { limit: RIWAYAT_RINGKAS_BERANDA, hitungTotal: true }),
        sukses,
      ),
      getJurnal(student.kelas, student.unit),
      cacheBagian(id, 'absensi', () => getAbsensi(id), sukses),
      cacheBagian(id, 'tertib', () => getTertib(id, student.unit), sukses),
      cacheBagian(id, 'ujian-status', () => getInfoUjian(id, student.unit)),
      cacheBagian(id, 'diri', () => getDataDiriSiswa(id), sukses),
    ])
    await lampirkanRekapanUjian()
    return {
      dashboard: {
        ...dashboard,
        tahfidz,
        qiroah,
        jurnal,
        absensi,
        tertib,
        jadwalUjian: infoUjian.berlangsung,
        hasilUjian: infoUjian.hasil,
      },
      diri,
      gagal: null,
      notifikasi: notifikasiHasil.item,
    }
  }

  let diri = diriKosong
  if (bagian === 'tahfidz') {
    dashboard.tahfidz = await cacheBagian(
      id,
      `tahfidz-h${hal}`,
      () => getTahfidz(id, student.unit, { limit: RIWAYAT_PER_HALAMAN, offset: offsetRiwayat, hitungTotal: true }),
      sukses,
    )
  }
  if (bagian === 'qiroah') {
    dashboard.qiroah = await cacheBagian(
      id,
      `qiroah-h${hal}`,
      () => getQiroah(id, student.unit, { limit: RIWAYAT_PER_HALAMAN, offset: offsetRiwayat, hitungTotal: true }),
      sukses,
    )
    await lampirkanRekapanUjian()
  }
  if (bagian === 'tahfidz' || bagian === 'qiroah') {
    const infoUjian = await cacheBagian(id, 'ujian-status', () => getInfoUjian(id, student.unit))
    dashboard.jadwalUjian = infoUjian.berlangsung
    dashboard.hasilUjian = infoUjian.hasil
  }
  if (bagian === 'jurnal') dashboard.jurnal = await getJurnal(student.kelas, student.unit)
  if (bagian === 'tertib') dashboard.tertib = await cacheBagian(id, 'tertib', () => getTertib(id, student.unit), sukses)
  if (bagian === 'profil' || bagian === 'pengaduan') {
    diri = await cacheBagian(id, 'diri', () => getDataDiriSiswa(id), sukses)
  }

  return { dashboard, diri, gagal: null, notifikasi: notifikasiHasil.item }
}
