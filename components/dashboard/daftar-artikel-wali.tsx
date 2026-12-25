'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { ArtikelWali, KategoriArtikelWali } from '@/data/articles'
import {
  SEMUA_KATEGORI,
  artikelDiurutkanBaru,
  filterArtikel,
  formatTanggalArtikel,
} from '@/lib/artikel-wali'

function BadgeKategori({ kategori }: { kategori: KategoriArtikelWali }) {
  const kelas =
    kategori === 'Apresiasi'
      ? 'bg-amber-100 text-amber-950'
      : kategori === 'Kegiatan'
        ? 'bg-sky-100 text-sky-950'
        : 'bg-emerald-100 text-emerald-950'
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${kelas}`}>{kategori}</span>
}

export function DaftarArtikelWali({ daftar }: { daftar: ArtikelWali[] }) {
  const [q, setQ] = useState('')
  const [kategori, setKategori] = useState<KategoriArtikelWali | 'Semua'>('Semua')

  const urut = useMemo(() => artikelDiurutkanBaru(daftar), [daftar])
  const hasil = useMemo(() => filterArtikel(urut, { q, kategori }), [urut, q, kategori])

  const tab: Array<KategoriArtikelWali | 'Semua'> = ['Semua', ...SEMUA_KATEGORI]

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <label className="block">
          <span className="sr-only">Cari artikel</span>
          <span className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari judul, ringkasan, isi, atau kategori…"
              className="w-full min-w-0 rounded-xl border border-input bg-background py-2.5 pl-10 pr-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </span>
        </label>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Filter kategori artikel">
          {tab.map((item) => {
            const aktif = kategori === item
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={aktif}
                onClick={() => setKategori(item)}
                className={
                  aktif
                    ? 'shrink-0 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground'
                    : 'shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted'
                }
              >
                {item}
              </button>
            )
          })}
        </div>
      </div>

      {hasil.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          Tidak ada artikel yang cocok dengan pencarian.
        </p>
      ) : (
        <ul className="space-y-3">
          {hasil.map((artikel) => (
            <li key={artikel.id}>
              <Link
                href={`/artikel/${artikel.slug}`}
                className="flex min-w-0 flex-col gap-2 rounded-2xl border bg-card p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  {artikel.eyebrow ? (
                    <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">{artikel.eyebrow}</p>
                  ) : null}
                  <h2 className="mt-0.5 text-balance text-sm font-extrabold leading-snug text-foreground sm:text-base">
                    {artikel.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{artikel.summary}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatTanggalArtikel(artikel.publishedAt)}</p>
                </div>
                <BadgeKategori kategori={artikel.category} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}