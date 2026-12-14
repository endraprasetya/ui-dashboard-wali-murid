import type { Metadata } from 'next'
import { QiroahDashboard } from '@/components/dashboard/qiroah-dashboard'
import { UjianBanner } from '@/components/dashboard/ujian-banner'
import { UjianQiroahRiwayat } from '@/components/dashboard/ujian-qiroah-riwayat'
import { PortalGagal, PortalKerangka } from '@/components/dashboard/portal-kerangka'
import { RiwayatPaginator } from '@/components/dashboard/riwayat-paginator'
import { RIWAYAT_PER_HALAMAN } from '@/lib/portal-egress'
import { muatPortal } from '@/lib/muat-portal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Qiroatul Quran | Portal Wali Murid',
}

export default async function QiroahPage({ searchParams }: { searchParams: Promise<{ hal?: string }> }) {
  const hal = Math.max(1, Number((await searchParams).hal) || 1)
  const { dashboard, gagal, notifikasi } = await muatPortal('qiroah', { halRiwayat: hal })
  if (gagal || !dashboard.student) return <PortalGagal pesan={gagal || 'Data siswa belum bisa dimuat.'} />

  const profil = {
    nama: dashboard.student.name,
    kelas: dashboard.student.kelas,
    unit: dashboard.student.unit,
    idSiswa: dashboard.student.idSiswa,
  }

  return (
    <PortalKerangka nama={dashboard.student.name} inisial={dashboard.student.initials} unit={dashboard.student.unit} aktif="/qiroah" notifikasi={notifikasi}>
      <UjianBanner jadwal={dashboard.jadwalUjian} />
      {dashboard.rekapanUjian.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-5 text-sm text-muted-foreground">
          Belum ada riwayat ujian kenaikan jilid untuk ananda.
        </p>
      ) : (
        <UjianQiroahRiwayat baris={dashboard.rekapanUjian} profil={profil} varian="penuh" />
      )}
      <QiroahDashboard
        nama={dashboard.student.name}
        kelas={dashboard.student.kelas}
        unit={dashboard.student.unit}
        data={dashboard.qiroah.data}
        error={dashboard.qiroah.error}
      />
      <RiwayatPaginator pathname="/qiroah" hal={hal} total={dashboard.qiroah.data.total} perHal={RIWAYAT_PER_HALAMAN} />
    </PortalKerangka>
  )
}
