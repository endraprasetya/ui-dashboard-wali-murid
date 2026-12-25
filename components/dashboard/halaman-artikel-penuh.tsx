import Link from 'next/link'
import type { ArtikelWali } from '@/data/articles'
import { formatTanggalArtikel } from '@/lib/artikel-wali'
import { GambarArtikelWali, IsiArtikelWali } from '@/components/dashboard/isi-artikel-wali'

function BadgeKategori({ kategori }: { kategori: ArtikelWali['category'] }) {
  const kelas =
    kategori === 'Apresiasi'
      ? 'bg-amber-100 text-amber-950'
      : kategori === 'Kegiatan'
        ? 'bg-sky-100 text-sky-950'
        : 'bg-emerald-100 text-emerald-950'
  return <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${kelas}`}>{kategori}</span>
}

export function HalamanArtikelPenuh({ artikel }: { artikel: ArtikelWali }) {
  return (
    <article className="min-w-0 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <BadgeKategori kategori={artikel.category} />
        <span>{formatTanggalArtikel(artikel.publishedAt)}</span>
      </div>
      {artikel.eyebrow ? (
        <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-emerald-700">{artikel.eyebrow}</p>
      ) : null}
      <h1 className="mt-2 text-balance text-xl font-extrabold uppercase leading-snug text-foreground sm:text-2xl">
        {artikel.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{artikel.summary}</p>

      <div className="mt-6 border-t pt-6">
        <IsiArtikelWali body={artikel.body} />
      </div>

      {artikel.gambar ? (
        <div className="mt-6">
          <GambarArtikelWali gambar={artikel.gambar} mode="ringkas" />
        </div>
      ) : null}

      <p className="mt-6">
        <Link href="/artikel" className="text-sm font-bold text-primary hover:underline">
          ← Kembali ke daftar artikel
        </Link>
      </p>
    </article>
  )
}