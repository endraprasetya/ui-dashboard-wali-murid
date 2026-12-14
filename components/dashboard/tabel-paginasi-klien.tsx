'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { RIWAYAT_PER_HALAMAN } from '@/lib/portal-egress'

export function TabelPaginasiKlien<T>({
  rows,
  perHal = RIWAYAT_PER_HALAMAN,
  judulKosong,
  renderBaris,
  getKunci,
}: {
  rows: T[]
  perHal?: number
  judulKosong: string
  getKunci: (row: T, indeks: number) => string
  renderBaris: (row: T, indeks: number) => ReactNode
}) {
  const [hal, setHal] = useState(1)
  const maxHal = Math.max(1, Math.ceil(rows.length / perHal))
  const halAman = Math.min(hal, maxHal)

  const potong = useMemo(() => {
    const awal = (halAman - 1) * perHal
    return rows.slice(awal, awal + perHal)
  }, [rows, halAman, perHal])

  if (rows.length === 0) {
    return <p className="mt-2 text-sm text-muted-foreground">{judulKosong}</p>
  }

  return (
    <div>
      <table className="mt-2 w-full min-w-[520px] text-left text-sm">
        <tbody>{potong.map((row, indeks) => renderBaris(row, indeks))}</tbody>
      </table>
      {maxHal > 1 ? (
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Halaman {halAman}/{maxHal} · {rows.length} baris
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={halAman <= 1}
              onClick={() => setHal((h) => Math.max(1, h - 1))}
              className="rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={halAman >= maxHal}
              onClick={() => setHal((h) => Math.min(maxHal, h + 1))}
              className="rounded-lg border px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}