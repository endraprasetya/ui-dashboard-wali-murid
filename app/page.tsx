import { DataBelumLengkap } from '@/components/dashboard/data-belum-lengkap'
import { BerandaRingkas } from '@/components/dashboard/beranda-ringkas'
import { ArtikelBerandaKartu } from '@/components/dashboard/artikel-beranda-kartu'
import { artikelUntukBeranda } from '@/lib/artikel-wali'
import { GreetingHero } from '@/components/dashboard/greeting-hero'
import { BannerKeringananWali } from '@/components/dashboard/banner-keringanan-wali'
import { SegarkanPengajuan } from '@/components/dashboard/segarkan-pengajuan'
import { JadwalAsasWali } from '@/components/dashboard/jadwal-asas-wali'
import { MateriHafalanAsasWali } from '@/components/dashboard/materi-hafalan-asas'
import { TAMPILKAN_MATERI_UJIAN_TAHFIDZ_ASAS_WALI } from '@/lib/konfigurasi-beranda-wali'
import { PengingatAsasWali } from '@/components/dashboard/pengingat-asas-wali'
import { PengingatRaporWali } from '@/components/dashboard/pengingat-rapor-wali'
import { PortalGagal, PortalKerangka } from '@/components/dashboard/portal-kerangka'
import { UjianBanner } from '@/components/dashboard/ujian-banner'
import { UjianQiroahRiwayat } from '@/components/dashboard/ujian-qiroah-riwayat'
import { ambilKeuanganAmpss } from '@/lib/ampss'
import { muatPengajuanUntukNis } from '@/lib/pengajuan-keringanan'
import { muatMateriHafalanAsas } from '@/lib/materi-hafalan-asas'
import { namaWaliDariDataDiri, noWaDariDataDiri } from '@/lib/pengaduan-wali'
import { bolehTampilTombolAjukanKegiatan, pengajuanUtamaUntukTampilan } from '@/lib/pengajuan-keringanan-tampilan'
import { muatPortal } from '@/lib/muat-portal'
import { dalamLimaHariSejakUjian } from '@/lib/ujian-rentang'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const revalidate = 0

export default async function DashboardPage() {
  const { dashboard, diri, gagal, notifikasi } = await muatPortal('beranda')
  if (gagal || !dashboard.student) return <PortalGagal pesan={gagal || 'Data siswa belum bisa dimuat.'} />

  const keuangan = await ambilKeuanganAmpss(dashboard.student.idSiswa, dashboard.student.nis)
  const daftarKeringanan = await muatPengajuanUntukNis(
    [dashboard.student.nis, dashboard.student.idSiswa],
    dashboard.student.unit,
  )
  const keringanan = pengajuanUtamaUntukTampilan(daftarKeringanan) ?? null
  const materiHafalan = TAMPILKAN_MATERI_UJIAN_TAHFIDZ_ASAS_WALI
    ? await muatMateriHafalanAsas(dashboard.student.idSiswa, dashboard.student.nis)
    : { materi: null as const, galat: undefined }
  const bolehAjukan = bolehTampilTombolAjukanKegiatan({
    belumTerbayar: keuangan.ringkas.belumTerbayar,
    errorKeuangan: keuangan.error,
    yatim: keuangan.yatim,
  })
  const hasilTerbaru = dashboard.rekapanUjian.filter((row) => dalamLimaHariSejakUjian(row.tanggal_ujian)).slice(0, 3)
  const artikelBeranda = artikelUntukBeranda()

  const profil = {
    nama: dashboard.student.name,
    kelas: dashboard.student.kelas,
    unit: dashboard.student.unit,
    idSiswa: dashboard.student.idSiswa,
  }

  return (
    <PortalKerangka nama={dashboard.student.name} inisial={dashboard.student.initials} unit={dashboard.student.unit} aktif="/" notifikasi={notifikasi}>
      <DataBelumLengkap kurang={diri.kurang} belumTertaut={!diri.data && !diri.error} pesan={diri.error} />
      <GreetingHero student={dashboard.student} />
      {artikelBeranda ? <ArtikelBerandaKartu artikel={artikelBeranda} /> : null}
      <PengingatAsasWali />
      <PengingatRaporWali />
      <BannerKeringananWali
        pengajuan={keringanan}
        bolehAjukan={bolehAjukan}
        tunggakan={keuangan.ringkas.belumTerbayar}
        daftarPengajuan={daftarKeringanan}
        namaSiswa={dashboard.student.name}
        namaWaliAwal={namaWaliDariDataDiri(diri.data)}
        noWaAwal={noWaDariDataDiri(diri.data)}
      />
      <JadwalAsasWali kelas={dashboard.student.kelas} />
      <MateriHafalanAsasWali materi={materiHafalan.materi} galat={materiHafalan.galat} />
      <SegarkanPengajuan />
      {hasilTerbaru.length > 0 ? <UjianQiroahRiwayat baris={hasilTerbaru} profil={profil} varian="beranda" /> : null}
      <UjianBanner jadwal={dashboard.jadwalUjian} />
      <BerandaRingkas
        data={dashboard}
        diri={diri}
        keuangan={{
          error: keuangan.error,
          belumTerbayar: keuangan.ringkas.belumTerbayar,
          terbayar: keuangan.ringkas.terbayar,
          yatim: keuangan.yatim,
        }}
      />
    </PortalKerangka>
  )
}
