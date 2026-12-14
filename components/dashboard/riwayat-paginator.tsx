import Link from 'next/link'
import { RIWAYAT_PER_HALAMAN } from '@/lib/portal-egress'

export function RiwayatPaginator({
  pathname,
  hal,
  total,
  perHal = RIWAYAT_PER_HALAMAN,
}: {
  pathname: string
  hal: number
  total: number
  perHal?: number
}) {
  const maxHal = Math.max(1, Math.ceil(total / perHal))
  if (maxHal <= 1) return null

  const halAman = Math.min(Math.max(hal, 1), maxHal)
  const sebelum = halAman > 1 ? halAman - 1 : null
  const berikut = halAman < maxHal ? halAman + 1 : null

  return (
    <nav className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground" aria-label="Halaman riwayat">
      <p>
        Menampilkan {Math.min(perHal, total - (halAman - 1) * perHal)} dari {total} baris · halaman {halAman}/{maxHal}
      </p>
      <div className="flex gap-2">
        {sebelum ? (
          <Link href={`${pathname}?hal=${sebelum}`} className="rounded-lg border px-3 py-1.5 font-semibold hover:bg-muted">
            Sebelumnya
          </Link>
        ) : null}
        {berikut ? (
          <Link href={`${pathname}?hal=${berikut}`} className="rounded-lg border px-3 py-1.5 font-semibold hover:bg-muted">
            Berikutnya
          </Link>
        ) : null}
      </div>
    </nav>
  )
}