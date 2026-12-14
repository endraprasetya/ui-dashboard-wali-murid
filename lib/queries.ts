import 'server-only'

import {
  currentMonthKey,
  currentMonthLabel,
  dateValue,
  displayValue,
  formatDisplayDate,
  formatMonthLabel,
  isoDate,
  text,
  todayIso,
} from '@/lib/format'
import { isStudentId } from '@/lib/student-id'
import { buildTertibData, emptyTertibData, mapPeringkatKelas, TERTIB_POINT_SELECT } from '@/lib/tertib-data'
import type { BarisPeringkatKelas } from '@/lib/tertib-saldo'
import { getAbsensiJurnalSiswa } from '@/lib/absensi-jurnal-wali'
import { kueriDenganUnit, muatSiswaUnit, rosterJurnalUnit } from '@/lib/isolasi-kueri'
import { saringJurnalUnit } from '@/lib/jurnal-isolasi'
import { filterOrKelasJurnal, normalKelasJurnal, variasiKelasJurnal } from '@/lib/kelas-jurnal'
import { JURNAL_MAX_BARIS, RIWAYAT_PER_HALAMAN, RIWAYAT_RINGKAS_BERANDA } from '@/lib/portal-egress'
import { getSupabase } from '@/lib/supabase'
import { muatRekapanUjianSiswa } from '@/lib/rekapan-qiroah-wali'
import { catatanPenguji, type RekapanRingkas } from '@/lib/ujian-relasi'
import { kolomUnitTidakAda, unitLogin, unitSama } from '@/lib/unit-isolasi'

async function hitungBarisSiswa(
  tabel: 'setoran_tahfidz' | 'setoran_qiroah',
  kolomId: 'id_setoran' | 'id_qiroah',
  idSiswa: string,
  unitAktif: string,
) {
  const supabase = getSupabase()
  if (unitAktif) {
    const ketat = await supabase
      .from(tabel)
      .select(kolomId, { count: 'exact', head: true })
      .eq('id_siswa', idSiswa)
      .eq('unit', unitAktif)
    if (!ketat.error) return ketat.count ?? 0
    if (!kolomUnitTidakAda(ketat.error)) return 0
  }
  const longgar = await supabase.from(tabel).select(kolomId, { count: 'exact', head: true }).eq('id_siswa', idSiswa)
  return longgar.count ?? 0
}

export type QueryResult<T> = {
  data: T
  error: string | null
}

export type OpsiRiwayatSiswa = {
  /** Baris per halaman (default 30). */
  limit?: number
  /** Offset 0-based (default 0). */
  offset?: number
  /** Ambil total dari count Supabase, bukan panjang array. */
  hitungTotal?: boolean
}

export type StudentProfile = {
  idSiswa: string
  name: string
  shortName: string
  initials: string
  classLabel: string
  nis: string
  unit: string
  kelas: string
}

export type TahfidzEntry = {
  id: string
  date: string
  surah: string
  ayat: string
  type: string
  status: string
  note: string
  ustadz: string
  tugas: string
  konfirmasi: string
}

export type TahfidzData = {
  latest: TahfidzEntry | null
  total: number
  lancar: number
  history: TahfidzEntry[]
}

export type QiroahEntry = {
  id: string
  date: string
  jilid: string
  halaman: string
  status: string
  note: string
  ustadz: string
  nilai: string
  tugas: string
  statusSetoran: string
}

export type QiroahData = {
  latest: QiroahEntry | null
  total: number
  recent: QiroahEntry[]
}

export type JurnalEntry = {
  id: string
  date: string
  iso: string
  mapel: string
  materi: string
  kegiatan: string
  jam: string
  guru: string
  semester: string
  hadir: string
  tidakHadir: string
  links: Array<{ tipe: string; url: string }>
  tugas: string
}

export type AttendanceEntry = {
  id: string
  date: string
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpha'
}

export type AttendanceData = {
  unavailable: boolean
  monthLabel: string
  present: number
  sick: number
  permission: number
  absent: number
  totalDays: number
  history: AttendanceEntry[]
}

export type TertibEntry = {
  id: string
  label: string
  points: number
  teacher: string
  month: string
  keterangan: string
  /** Tanggal pencatatan poin oleh guru (dari created_at / tanggal transaksi). */
  tanggal: string
}

export type TertibData = {
  modal: number
  sisa: number
  /** Sisa saldo bulanan (alias `sisa`, modal 200 + kebaikan − pelanggaran). */
  total: number
  prestasi: number
  pelanggaran: number
  bulan: string
  bulanLabel: string
  items: TertibEntry[]
}

export type JadwalUjian = {
  id: string
  jilid: string
  tanggal: string
  waktu: string
  penguji: string
  status: 'menunggu_jadwal' | 'terjadwal'
}

export type HasilUjianJilid = {
  id: string
  jilidAsal: string
  jilidTujuan: string
  tanggal: string
  penguji: string
  predikat: string
  keputusan: string
  nilai: string
  catatanPenguji: string
}

export type InfoUjian = {
  berlangsung: JadwalUjian | null
  hasil: HasilUjianJilid[]
}

export type DashboardData = {
  student: StudentProfile | null
  studentError: string | null
  tahfidz: QueryResult<TahfidzData>
  qiroah: QueryResult<QiroahData>
  jurnal: QueryResult<JurnalEntry[]>
  absensi: QueryResult<AttendanceData>
  tertib: QueryResult<TertibData>
  jadwalUjian: JadwalUjian | null
  hasilUjian: HasilUjianJilid[]
  rekapanUjian: RekapanRingkas[]
  rekapanUjianError: string | null
}

const emptyTahfidz: TahfidzData = { latest: null, total: 0, lancar: 0, history: [] }
const emptyQiroah: QiroahData = { latest: null, total: 0, recent: [] }
const emptyAttendance: AttendanceData = {
  unavailable: false,
  monthLabel: currentMonthLabel(),
  present: 0,
  sick: 0,
  permission: 0,
  absent: 0,
  totalDays: 0,
  history: [],
}
const emptyTertib: TertibData = emptyTertibData()

function assertStudentId(idSiswa: string) {
  if (!isStudentId(idSiswa)) {
    throw new Error('Invalid student session')
  }
}

function logQueryError(scope: string, error: { code?: string; message?: string }) {
  console.error(`${scope} query failed`, error.code ?? '', error.message ?? '')
}

function isMissingTable(error: { code?: string; message?: string }) {
  return error.code === 'PGRST205' || (error.message ?? '').toLowerCase().includes('schema cache')
}

function kolomGuruTidakAda(error?: { code?: string; message?: string } | null) {
  const pesan = (error?.message ?? '').toLowerCase()
  return (
    error?.code === 'PGRST204' ||
    error?.code === '42703' ||
    (pesan.includes('guru') && pesan.includes('does not exist'))
  )
}

function sortedRows<T extends { tanggal?: unknown }>(rows: T[]) {
  return rows
    .map((row, index) => ({ row, index, time: dateValue(row.tanggal) }))
    .sort((left, right) => right.time - left.time || left.index - right.index)
    .map((item) => item.row)
}

function initialsFrom(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
  return letters.join('') || 'WM'
}

function toStudent(row: {
  id_siswa: unknown
  nama_siswa: unknown
  kelas: unknown
  unit: unknown
  nis: unknown
}): StudentProfile {
  const name = text(row.nama_siswa) || 'Siswa'
  const kelas = text(row.kelas)
  const idSiswa = text(row.id_siswa)

  return {
    idSiswa,
    name,
    shortName: name.split(/\s+/)[0] || name,
    initials: initialsFrom(name),
    classLabel: kelas ? `Kelas ${kelas}` : 'Kelas belum diisi',
    nis: text(row.nis) || idSiswa,
    unit: text(row.unit) || 'Unit belum diisi',
    kelas,
  }
}

function shortStatus(status: string, note: string) {
  if (status && status.length <= 24) return status
  const combined = `${status} ${note}`.toLowerCase()
  if (combined.includes('lancar')) return 'Lancar'
  if (combined.includes('selesai')) return 'Selesai'
  if (combined.includes('ulang')) return 'Perlu Mengulang'
  return status ? 'Catatan' : '-'
}

function bacaanTahfidz(row: Record<string, unknown>) {
  const ziyadah = text(row.hafalan_baru) || text(row.surah) || text(row.surah_ziyadah)
  const murojaah = text(row.murojaah) || [text(row.surah_murojaah), text(row.ayat_murojaah)].filter(Boolean).join(' ')
  if (ziyadah && murojaah) return `${ziyadah} · murojaah ${murojaah}`
  return ziyadah || murojaah || '-'
}

function ayatTahfidz(row: Record<string, unknown>) {
  const mulai = text(row.ayat_mulai) || text(row.ayat_ziyadah)
  const selesai = text(row.ayat_selesai)
  if (mulai || selesai) return `${mulai || '…'} – ${selesai || mulai}`
  return text(row.ayat_murojaah) || '-'
}

function jenisTahfidz(row: Record<string, unknown>) {
  const tipe = text(row.tipe_tugas)
  if (tipe) return tipe
  const ziyadah = Boolean(text(row.hafalan_baru) || text(row.surah) || text(row.surah_ziyadah))
  const murojaah = Boolean(text(row.murojaah) || text(row.surah_murojaah))
  if (ziyadah && murojaah) return 'Ziyadah & Murojaah'
  if (murojaah) return 'Murojaah'
  if (ziyadah) return 'Ziyadah'
  return '-'
}

function tugasTahfidz(row: Record<string, unknown>) {
  const rumah = text(row.tugas_rumah)
  if (rumah) {
    const ziyadah = /ziyadah aktif/i.test(rumah)
    const murojaah = /murojaah aktif/i.test(rumah)
    if (ziyadah || murojaah) {
      const bagian = [ziyadah ? 'Ziyadah' : '', murojaah ? 'Murojaah' : ''].filter(Boolean).join(' & ')
      const sisa = rumah.replace(/\[?\s*(ziyadah|murojaah)\s+aktif\s*\]?/gi, ' ').replace(/\s+/g, ' ').trim()
      return sisa ? `${bagian} · ${sisa}` : bagian
    }
    return rumah
  }
  const surah = text(row.surah_tugas)
  const mulai = text(row.ayat_mulai_tugas)
  const selesai = text(row.ayat_selesai_tugas)
  if (!surah && !mulai && !selesai) return ''
  const rentang = mulai && selesai ? `${mulai}–${selesai}` : mulai || selesai
  return [surah, rentang].filter(Boolean).join(' ')
}

function toTahfidz(row: Record<string, unknown>, index: number): TahfidzEntry {
  const note = text(row.keterangan_pesan_hafalan) || text(row.keterangan)
  const status = shortStatus(text(row.status), note)

  return {
    id: text(row.id_setoran) || `tahfidz-${index}`,
    date: formatDisplayDate(row.tanggal),
    surah: bacaanTahfidz(row),
    ayat: ayatTahfidz(row),
    type: jenisTahfidz(row),
    status,
    note,
    ustadz: text(row.nama_ustadz) || '-',
    tugas: tugasTahfidz(row),
    konfirmasi: text(row.konfirmasi_ortu),
  }
}

function toQiroah(row: Record<string, unknown>, index: number): QiroahEntry {
  return {
    id: text(row.id_qiroah) || `qiroah-${index}`,
    date: formatDisplayDate(row.tanggal),
    jilid: text(row.jilid) || '-',
    halaman: text(row.halaman) || '-',
    status: text(row.status) || '-',
    note: text(row.catatan) || 'Belum ada catatan pengajar.',
    ustadz: text(row.ustadz) || '-',
    nilai: text(row.nilai),
    tugas: text(row.tugas_rumah),
    statusSetoran: text(row.status_setoran),
  }
}

export { normalKelasJurnal } from '@/lib/kelas-jurnal'

function jurnalBerisi(row: Record<string, unknown>) {
  return Boolean(
    text(row.mapel) ||
      text(row.materi) ||
      text(row.kegiatan) ||
      text(row.tugas) ||
      parseLinks(row.links).length > 0,
  )
}

function toJurnal(row: Record<string, unknown>, index: number): JurnalEntry {
  return {
    id: text(row.id) || `jurnal-${index}`,
    date: formatDisplayDate(row.tanggal),
    iso: isoDate(row.tanggal),
    mapel: text(row.mapel) || 'Pembelajaran',
    materi: text(row.materi),
    kegiatan: text(row.kegiatan),
    jam: text(row.jam) || '-',
    guru: text(row.guru) || text(row.nama_guru) || text(row.nama_ustadz),
    semester: text(row.semester),
    hadir: displayValue(row.hadir),
    tidakHadir: displayValue(row.tidak_hadir),
    links: parseLinks(row.links),
    tugas: text(row.tugas),
  }
}

function parseLinks(value: unknown): Array<{ tipe: string; url: string }> {
  if (Array.isArray(value)) {
    return value
      .map((item) => ({
        tipe: String(item?.tipe || 'video'),
        url: String(item?.url || '').trim(),
      }))
      .filter((item) => item.url)
  }

  if (typeof value === 'string' && value.trim()) {
    try {
      return parseLinks(JSON.parse(value))
    } catch {
      return []
    }
  }

  return []
}

function classifyAttendance(row: Record<string, unknown>): AttendanceEntry['status'] | null {
  const raw = [row.status, row.keterangan, row.kehadiran, row.status_kehadiran, row.ket]
    .map((value) => text(value))
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (!raw) {
    if (row.alpha === true || row.alpa === true || row.alpha === 1 || row.alpa === 1) return 'Alpha'
    if (row.sakit === true || row.sakit === 1) return 'Sakit'
    if (row.izin === true || row.izin === 1) return 'Izin'
    if (row.hadir === true || row.hadir === 1) return 'Hadir'
    return null
  }

  if (raw.includes('alpha') || raw.includes('alpa') || raw.includes('tanpa keterangan')) return 'Alpha'
  if (raw.includes('sakit')) return 'Sakit'
  if (raw.includes('izin')) return 'Izin'
  if (raw.includes('hadir')) return 'Hadir'
  return null
}

function monthKeyFromRow(row: Record<string, unknown>) {
  const time = dateValue(row.tanggal ?? row.tgl ?? row.date ?? row.created_at)
  if (!time) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(time))
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  return `${year}-${month}`
}

export async function getStudent(idSiswa: string): Promise<QueryResult<StudentProfile | null>> {
  assertStudentId(idSiswa)

  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('siswa')
    .select('id_siswa, nama_siswa, kelas, unit, nis')
    .eq('id_siswa', idSiswa)
    .maybeSingle()

  if (error) {
    logQueryError('siswa', error)
    return { data: null, error: 'Data siswa belum bisa dimuat.' }
  }

  return { data: data ? toStudent(data) : null, error: null }
}

export async function getTahfidz(
  idSiswa: string,
  unit = '',
  opsi: OpsiRiwayatSiswa = {},
): Promise<QueryResult<TahfidzData>> {
  assertStudentId(idSiswa)
  const siswa = await muatSiswaUnit(idSiswa)
  const unitAktif = unitLogin(unit) || siswa?.unit || ''
  if (!siswa || (unitAktif && siswa.unit && !unitSama(siswa.unit, unitAktif))) {
    return { data: emptyTahfidz, error: siswa ? 'Data tahfidz di luar unit ananda.' : 'Data siswa belum bisa dimuat.' }
  }

  const limit = Math.min(Math.max(opsi.limit ?? RIWAYAT_PER_HALAMAN, 1), 50)
  const offset = Math.max(opsi.offset ?? 0, 0)
  const kolom =
    'id_setoran, tanggal, id_siswa, hafalan_baru, murojaah, keterangan_pesan_hafalan, keterangan, tugas_rumah, nama_ustadz, surah, ayat_mulai, ayat_selesai, status, tipe_tugas, konfirmasi_ortu, surah_ziyadah, ayat_ziyadah, surah_murojaah, ayat_murojaah, surah_tugas, ayat_mulai_tugas, ayat_selesai_tugas'
  const supabase = getSupabase()

  let total = 0
  if (opsi.hitungTotal) {
    total = await hitungBarisSiswa('setoran_tahfidz', 'id_setoran', idSiswa, unitAktif)
  }

  const { rows, error } = await kueriDenganUnit(
    unitAktif,
    () =>
      supabase
        .from('setoran_tahfidz')
        .select(`${kolom}, unit`)
        .eq('id_siswa', idSiswa)
        .eq('unit', unitAktif)
        .order('tanggal', { ascending: false })
        .range(offset, offset + limit - 1),
    () =>
      supabase
        .from('setoran_tahfidz')
        .select(kolom)
        .eq('id_siswa', idSiswa)
        .order('tanggal', { ascending: false })
        .range(offset, offset + limit - 1),
    { idSiswa },
  )

  if (error) {
    logQueryError('tahfidz', error)
    return { data: emptyTahfidz, error: 'Riwayat tahfidz belum bisa dimuat.' }
  }

  const history = sortedRows(rows).map(toTahfidz)
  const lancar = history.filter((entry) => /(lancar|selesai)/i.test(entry.status)).length
  if (!opsi.hitungTotal) total = history.length

  return {
    data: {
      latest: history[0] ?? null,
      total,
      lancar,
      history,
    },
    error: null,
  }
}

export async function getQiroah(
  idSiswa: string,
  unit = '',
  opsi: OpsiRiwayatSiswa = {},
): Promise<QueryResult<QiroahData>> {
  assertStudentId(idSiswa)
  const siswa = await muatSiswaUnit(idSiswa)
  const unitAktif = unitLogin(unit) || siswa?.unit || ''
  if (!siswa || (unitAktif && siswa.unit && !unitSama(siswa.unit, unitAktif))) {
    return { data: emptyQiroah, error: siswa ? 'Data qiroah di luar unit ananda.' : 'Data siswa belum bisa dimuat.' }
  }

  const limit = Math.min(Math.max(opsi.limit ?? RIWAYAT_PER_HALAMAN, 1), 50)
  const offset = Math.max(opsi.offset ?? 0, 0)
  const kolom = 'id_qiroah, tanggal, id_siswa, ustadz, jilid, halaman, status, catatan, tugas_rumah, status_setoran, nilai'
  const supabase = getSupabase()

  let total = 0
  if (opsi.hitungTotal) {
    total = await hitungBarisSiswa('setoran_qiroah', 'id_qiroah', idSiswa, unitAktif)
  }

  const { rows, error } = await kueriDenganUnit(
    unitAktif,
    () =>
      supabase
        .from('setoran_qiroah')
        .select(`${kolom}, unit`)
        .eq('id_siswa', idSiswa)
        .eq('unit', unitAktif)
        .order('tanggal', { ascending: false })
        .range(offset, offset + limit - 1),
    () =>
      supabase
        .from('setoran_qiroah')
        .select(kolom)
        .eq('id_siswa', idSiswa)
        .order('tanggal', { ascending: false })
        .range(offset, offset + limit - 1),
    { idSiswa },
  )

  if (error) {
    logQueryError('qiroah', error)
    return { data: emptyQiroah, error: 'Progres qiroah belum bisa dimuat.' }
  }

  const recent = sortedRows(rows).map(toQiroah)
  if (!opsi.hitungTotal) total = recent.length

  return {
    data: {
      latest: recent[0] ?? null,
      total,
      recent,
    },
    error: null,
  }
}

export async function getJurnal(kelas: string, unit = ''): Promise<QueryResult<JurnalEntry[]>> {
  const className = kelas.trim()
  const unitAktif = unitLogin(unit)
  if (!className || !unitAktif) return { data: [], error: null }

  const kunci = normalKelasJurnal(className)
  const filterKelas = filterOrKelasJurnal(variasiKelasJurnal(className, unitAktif))
  const kolomDenganGuru = 'id, tanggal, kelas, mapel, materi, kegiatan, jam, semester, hadir, tidak_hadir, links, tugas, guru'
  const kolomTanpaGuru = 'id, tanggal, kelas, mapel, materi, kegiatan, jam, semester, hadir, tidak_hadir, links, tugas'
  const supabase = getSupabase()
  const roster = await rosterJurnalUnit(className, unitAktif)
  const cocokKelas = (daftar: Record<string, unknown>[]) =>
    saringJurnalUnit(
      daftar.filter((row) => normalKelasJurnal(text(row.kelas)) === kunci),
      roster,
    )

  async function ambil(kolom: string) {
    const pageSize = 1000
    const semua: Record<string, unknown>[] = []
    let from = 0
    let sertakanUnit = true

    while (semua.length < JURNAL_MAX_BARIS) {
      const sisa = JURNAL_MAX_BARIS - semua.length
      const ukuran = Math.min(pageSize, sisa)
      const { data, error } = await supabase
        .from('jurnal_pembelajaran')
        .select(sertakanUnit ? `${kolom}, unit` : kolom)
        .or(filterKelas)
        .order('tanggal', { ascending: false })
        .order('jam', { ascending: true })
        .range(from, from + ukuran - 1)

      if (error && sertakanUnit && kolomUnitTidakAda(error)) {
        sertakanUnit = false
        continue
      }
      if (error && kolomGuruTidakAda(error)) {
        return { rows: cocokKelas(semua), error }
      }
      if (error) {
        logQueryError('jurnal', error)
        return { rows: [] as Record<string, unknown>[], error }
      }
      const baris = (data ?? []) as Record<string, unknown>[]
      semua.push(...baris)
      if (baris.length < ukuran) break
      from += ukuran
    }

    return { rows: cocokKelas(semua), error: null }
  }

  let hasil = await ambil(kolomDenganGuru)
  if (hasil.error && kolomGuruTidakAda(hasil.error)) {
    hasil = await ambil(kolomTanpaGuru)
  }
  if (hasil.error && !kolomGuruTidakAda(hasil.error) && hasil.rows.length === 0) {
    return { data: [], error: 'Jurnal pembelajaran belum bisa dimuat.' }
  }

  const mentah = sortedRows(cocokKelas(hasil.rows).filter(jurnalBerisi)).map(toJurnal)
  const unik = new Map<string, JurnalEntry>()
  for (const item of mentah) {
    const kunciSlot = `${item.iso}|${Number.parseInt(item.jam, 10) || item.jam}`
    const ada = unik.get(kunciSlot)
    if (!ada || skorJurnal(item) >= skorJurnal(ada)) unik.set(kunciSlot, item)
  }
  const entries = [...unik.values()].sort((a, b) => b.iso.localeCompare(a.iso) || (Number.parseInt(a.jam, 10) || 0) - (Number.parseInt(b.jam, 10) || 0))
  return { data: entries, error: null }
}

function skorJurnal(item: JurnalEntry) {
  return [item.materi, item.kegiatan, item.tugas, item.mapel && item.mapel !== 'Pembelajaran' ? item.mapel : ''].filter(Boolean).length
}

export async function getAbsensi(idSiswa: string): Promise<QueryResult<AttendanceData>> {
  assertStudentId(idSiswa)

  const profil = await getStudent(idSiswa)
  if (!profil.data) {
    return { data: emptyAttendance, error: profil.error || 'Data siswa belum bisa dimuat.' }
  }

  const { data: rekap, error } = await getAbsensiJurnalSiswa({
    idSiswa,
    namaSiswa: profil.data.name,
    kelas: profil.data.kelas,
    unit: profil.data.unit,
  })

  if (error) {
    return { data: emptyAttendance, error }
  }

  const history: AttendanceEntry[] = rekap.rincianTidakHadir.slice(0, RIWAYAT_RINGKAS_BERANDA).map((item) => ({
    id: item.tanggal,
    date: item.tanggalLabel,
    status: item.status === 'Alpha' ? 'Alpha' : item.status,
  }))

  const totalDays = rekap.hariEfektif

  return {
    data: {
      unavailable: false,
      monthLabel: rekap.bulanLabel,
      present: rekap.hariHadir,
      sick: rekap.sakit,
      permission: rekap.izin,
      absent: rekap.alpha,
      totalDays,
      history,
    },
    error: null,
  }
}

export async function getTertib(idSiswa: string, unit = ''): Promise<QueryResult<TertibData>> {
  assertStudentId(idSiswa)
  const siswa = await muatSiswaUnit(idSiswa)
  const unitAktif = unitLogin(unit) || siswa?.unit || ''
  if (!siswa || (unitAktif && siswa.unit && !unitSama(siswa.unit, unitAktif))) {
    return { data: emptyTertib, error: siswa ? 'Catatan ketertiban di luar unit ananda.' : 'Data siswa belum bisa dimuat.' }
  }

  const supabase = getSupabase()
  const { rows, error } = await kueriDenganUnit(
    unitAktif,
    () =>
      supabase
        .from('tertib_point')
        .select(`${TERTIB_POINT_SELECT}, unit`)
        .eq('id_siswa', idSiswa)
        .eq('unit', unitAktif)
        .order('created_at', { ascending: false })
        .limit(50),
    () =>
      supabase
        .from('tertib_point')
        .select(TERTIB_POINT_SELECT)
        .eq('id_siswa', idSiswa)
        .order('created_at', { ascending: false })
        .limit(50),
    { idSiswa },
  )

  if (error) {
    logQueryError('tertib', error)
    return { data: emptyTertib, error: 'Catatan ketertiban belum bisa dimuat.' }
  }

  const bulan = currentMonthKey()
  return {
    data: buildTertibData(rows, idSiswa, bulan),
    error: null,
  }
}

export async function getTertibPeringkatKelas(
  kelas: string,
  idSiswa: string,
  bulan = currentMonthKey(),
  unit?: string,
): Promise<BarisPeringkatKelas[]> {
  const className = kelas.trim()
  const unitAktif = unitLogin(unit)
  if (!className || !unitAktif || !isStudentId(idSiswa)) return []

  const supabase = getSupabase()
  let querySiswa = supabase
    .from('siswa')
    .select('id_siswa, nama_siswa, kelas, unit')
    .eq('kelas', className)
    .not('kelas', 'ilike', '%Alumni%')
    .order('nama_siswa', { ascending: true })

  if (unitAktif) querySiswa = querySiswa.eq('unit', unitAktif)

  let { data: siswaKelas, error: galatSiswa } = await querySiswa
  let daftarSiswa = (siswaKelas ?? []).filter((row) => unitSama(row.unit, unitAktif))

  if (!galatSiswa && daftarSiswa.length === 0) {
    const longgar = await supabase
      .from('siswa')
      .select('id_siswa, nama_siswa, kelas, unit')
      .eq('kelas', className)
      .not('kelas', 'ilike', '%Alumni%')
      .order('nama_siswa', { ascending: true })
    daftarSiswa = (longgar.data ?? []).filter((row) => unitSama(row.unit, unitAktif))
    galatSiswa = longgar.error
  }

  if (galatSiswa || !daftarSiswa.length) {
    if (galatSiswa) logQueryError('siswa-kelas-tertib', galatSiswa)
    return []
  }

  const ids = daftarSiswa.map((row) => String(row.id_siswa)).filter(Boolean)
  let queryLog = supabase
    .from('tertib_point')
    .select('id_siswa, bulan, pts, unit')
    .eq('bulan', bulan)
    .in('id_siswa', ids)

  if (unitAktif) queryLog = queryLog.eq('unit', unitAktif)

  let { data: logs, error: galatLog } = await queryLog
  if (galatLog && kolomUnitTidakAda(galatLog)) {
    const ulang = await supabase
      .from('tertib_point')
      .select('id_siswa, bulan, pts')
      .eq('bulan', bulan)
      .in('id_siswa', ids)
    logs = ulang.data
    galatLog = ulang.error
  }

  if (galatLog) {
    logQueryError('tertib-peringkat', galatLog)
    return []
  }

  return mapPeringkatKelas(daftarSiswa, (logs ?? []) as Record<string, unknown>[], bulan, unitAktif)
}

export function dashboardKosong(student: StudentProfile | null, studentError: string | null = null): DashboardData {
  return {
    student,
    studentError,
    tahfidz: { data: emptyTahfidz, error: null },
    qiroah: { data: emptyQiroah, error: null },
    jurnal: { data: [], error: null },
    absensi: { data: emptyAttendance, error: null },
    tertib: { data: emptyTertib, error: null },
    jadwalUjian: null,
    hasilUjian: [],
    rekapanUjian: [],
    rekapanUjianError: null,
  }
}

export async function getDashboard(idSiswa: string): Promise<DashboardData> {
  const studentResult = await getStudent(idSiswa)
  if (!studentResult.data) {
    return {
      student: null,
      studentError: studentResult.error,
      tahfidz: { data: emptyTahfidz, error: null },
      qiroah: { data: emptyQiroah, error: null },
      jurnal: { data: [], error: null },
      absensi: { data: emptyAttendance, error: null },
      tertib: { data: emptyTertib, error: null },
      jadwalUjian: null,
      hasilUjian: [],
      rekapanUjian: [],
      rekapanUjianError: null,
    }
  }

  const unit = studentResult.data.unit
  const [tahfidz, qiroah, jurnal, absensi, tertib, infoUjian] = await Promise.all([
    getTahfidz(idSiswa, unit),
    getQiroah(idSiswa, unit),
    getJurnal(studentResult.data.kelas, unit),
    getAbsensi(idSiswa),
    getTertib(idSiswa, unit),
    getInfoUjian(idSiswa, unit),
  ])

  return {
    student: studentResult.data,
    studentError: null,
    tahfidz,
    qiroah,
    jurnal,
    absensi,
    tertib,
    jadwalUjian: infoUjian.berlangsung,
    hasilUjian: infoUjian.hasil,
    rekapanUjian: [],
    rekapanUjianError: null,
  }
}

function pecahStatusUjian(status: unknown) {
  const raw = text(status)
  const [inti, jam] = raw.split('|')
  const kunci = inti.toLowerCase()
  const waktu = jam && /^\d{2}:\d{2}/.test(jam.trim()) ? jam.trim().slice(0, 5) : ''
  if (kunci === 'terjadwal') return { status: 'terjadwal' as const, waktu }
  if (kunci === 'menunggu_jadwal' || kunci === 'menunggu ujian' || kunci.includes('menunggu') || kunci.includes('pengajuan') || kunci.includes('antr')) {
    return { status: 'menunggu_jadwal' as const, waktu: '' }
  }
  return null
}

function kunciJilid(value: unknown) {
  const teks = text(value).toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!teks) return ''
  if (teks.includes('quran') || teks.includes('qur') || teks.includes('talaqqi')) return 'quran'
  const jilid = teks.match(/jilid(\d)/)
  if (jilid) return `jilid${jilid[1]}`
  return teks
}

export async function getInfoUjian(idSiswa: string, unit = ''): Promise<InfoUjian> {
  const siswa = isStudentId(idSiswa) ? await muatSiswaUnit(idSiswa) : null
  const unitAktif = unitLogin(unit) || siswa?.unit || ''
  if (!siswa || (unitAktif && siswa.unit && !unitSama(siswa.unit, unitAktif))) {
    return { berlangsung: null, hasil: [] }
  }

  const supabase = getSupabase()
  const [pengajuan, rekapan] = await Promise.all([
    kueriDenganUnit(
      unitAktif,
      () =>
        supabase
          .from('pengajuan')
          .select('id_pengajuan, jilid_diujikan, tanggal_pelaksanaan, tanggal_diajukan, nama_penguji, status, id_siswa, unit')
          .eq('id_siswa', idSiswa)
          .eq('unit', unitAktif),
      () =>
        supabase
          .from('pengajuan')
          .select('id_pengajuan, jilid_diujikan, tanggal_pelaksanaan, tanggal_diajukan, nama_penguji, status, id_siswa')
          .eq('id_siswa', idSiswa),
      { idSiswa },
    ),
    muatRekapanUjianSiswa(idSiswa, unitAktif, {
      nama: siswa.nama,
      kelas: siswa.kelas,
      unit: unitAktif,
      nis: siswa.nis,
    }),
  ])

  if (pengajuan.error) logQueryError('jadwal ujian', pengajuan.error)

  const daftarRekap = rekapan.rows as RekapanRingkas[]
  const jilidSelesai = new Set(daftarRekap.map((row) => kunciJilid(row.jilid_asal)).filter(Boolean))
  const hasil = [...daftarRekap]
    .sort((a, b) => text(b.tanggal_ujian).localeCompare(text(a.tanggal_ujian)))
    .map((row) => ({
      id: text(row.id_ujian),
      jilidAsal: text(row.jilid_asal) || 'kenaikan jilid',
      jilidTujuan: text(row.jilid_tujuan),
      tanggal: text(row.tanggal_ujian).slice(0, 10),
      penguji: text(row.penguji),
      predikat: text(row.predikat),
      keputusan: text(row.keputusan) || 'Selesai',
      nilai: text(row.nilai_akhir),
      catatanPenguji: catatanPenguji(row),
    }))

  const hariIni = todayIso()
  const daftar = pengajuan.rows
    .map((row) => {
      if (jilidSelesai.has(kunciJilid(row.jilid_diujikan))) return null
      const status = pecahStatusUjian(row.status)
      if (!status) return null
      return {
        id: text(row.id_pengajuan),
        jilid: text(row.jilid_diujikan) || 'kenaikan jilid',
        tanggal: text(row.tanggal_pelaksanaan),
        waktu: status.waktu,
        penguji: text(row.nama_penguji),
        status: status.status,
        urutan: text(row.tanggal_pelaksanaan) || text(row.tanggal_diajukan),
      }
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  const terjadwal = daftar.filter((item) => item.status === 'terjadwal').sort((a, b) => a.urutan.localeCompare(b.urutan))
  const berlangsung =
    terjadwal.find((item) => item.tanggal >= hariIni) ||
    terjadwal[terjadwal.length - 1] ||
    daftar.find((item) => item.status === 'menunggu_jadwal') ||
    null

  return { berlangsung, hasil }
}

export async function getJadwalUjian(idSiswa: string): Promise<JadwalUjian | null> {
  const info = await getInfoUjian(idSiswa)
  return info.berlangsung
}
