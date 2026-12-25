import type { Metadata } from 'next'
import { Newspaper } from 'lucide-react'
import { DaftarArtikelWali } from '@/components/dashboard/daftar-artikel-wali'
import { PortalGagal, PortalKerangka } from '@/components/dashboard/portal-kerangka'
import { ARTIKEL_WALI } from '@/data/articles'
import { artikelDiurutkanBaru } from '@/lib/artikel-wali'
import { muatPortal } from '@/lib/muat-portal'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Artikel | Portal Wali Murid',
}

export default async function ArtikelPage() {
  const { dashboard, gagal, notifikasi } = await muatPortal('artikel')
  if (gagal || !dashboard.student) return <PortalGagal pesan={gagal || 'Data siswa belum bisa dimuat.'} />

  const jumlah = artikelDiurutkanBaru(ARTIKEL_WALI).length

  return (
    <PortalKerangka
      nama={dashboard.student.name}
      inisial={dashboard.student.initials}
      unit={dashboard.student.unit}
      aktif="/artikel"
      notifikasi={notifikasi}
    >
      <section className="min-w-0 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Newspaper className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-foreground">Artikel</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Apresiasi, kegiatan, dan materi edukasi untuk wali murid. Urutan terbaru di atas.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{jumlah} artikel tersedia</p>
          </div>
        </div>
        <div className="mt-6 min-w-0">
          <DaftarArtikelWali daftar={ARTIKEL_WALI} />
        </div>
      </section>
    </PortalKerangka>
  )
}