import Link from 'next/link'
import type { ArtikelWali } from '@/data/articles'
import { formatTanggalArtikel } from '@/lib/artikel-wali'
import { GambarArtikelWali, IsiArtikelWali } from '@/components/dashboard/isi-artikel-wali'

export function ArtikelBerandaKartu({ artikel }: { artikel: ArtikelWali }) {
  return (
    <section
      aria-labelledby="judul-artikel-beranda"
      className="rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-sm sm:p-6"
    >
      {artikel.eyebrow ? (
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">{artikel.eyebrow}</p>
      ) : null}
      <h2
        id="judul-artikel-beranda"
        className="mt-2 text-balance text-base font-extrabold uppercase leading-snug tracking-tight text-emerald-950 sm:text-lg"
      >
        {artikel.title}
      </h2>

      <IsiArtikelWali body={artikel.body} className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-900 sm:text-base sm:leading-7" />

      {artikel.gambar ? <GambarArtikelWali gambar={artikel.gambar} mode="ringkas" /> : null}

      <FooterArtikelBeranda publishedAt={artikel.publishedAt} slug={artikel.slug} />
    </section>
  )
}

function FooterArtikelBeranda({ publishedAt, slug }: { publishedAt: string; slug: string }) {
  return (
    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        {formatTanggalArtikel(publishedAt)} ·{' '}
        <Link href={`/artikel/${slug}`} className="font-semibold text-primary underline-offset-2 hover:underline">
          Baca selengkapnya
        </Link>
      </p>
      <Link
        href="/artikel"
        className="inline-flex w-full items-center justify-center rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 sm:w-auto sm:text-sm"
      >
        Lihat semua artikel
      </Link>
    </div>
  )
}