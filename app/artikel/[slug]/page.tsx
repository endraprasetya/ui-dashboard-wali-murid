import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HalamanArtikelPenuh } from '@/components/dashboard/halaman-artikel-penuh'
import { PortalGagal, PortalKerangka } from '@/components/dashboard/portal-kerangka'
import { ARTIKEL_WALI } from '@/data/articles'
import { artikelDariSlug, artikelTerjadwalAktif } from '@/lib/artikel-wali'
import { muatPortal } from '@/lib/muat-portal'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const artikel = artikelDariSlug(slug)
  if (!artikel) return { title: 'Artikel | Portal Wali Murid' }
  return { title: `${artikel.title} | Portal Wali Murid` }
}

export function generateStaticParams() {
  return ARTIKEL_WALI.map((item) => ({ slug: item.slug }))
}

export default async function ArtikelSlugPage({ params }: Props) {
  const { slug } = await params
  const artikel = artikelDariSlug(slug)
  if (!artikel || !artikelTerjadwalAktif(artikel)) notFound()

  const { dashboard, gagal, notifikasi } = await muatPortal('artikel')
  if (gagal || !dashboard.student) return <PortalGagal pesan={gagal || 'Data siswa belum bisa dimuat.'} />

  return (
    <PortalKerangka
      nama={dashboard.student.name}
      inisial={dashboard.student.initials}
      unit={dashboard.student.unit}
      aktif="/artikel"
      notifikasi={notifikasi}
    >
      <HalamanArtikelPenuh artikel={artikel} />
    </PortalKerangka>
  )
}