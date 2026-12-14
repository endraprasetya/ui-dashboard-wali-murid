'use client'

import { useMemo, useState } from 'react'
import type { RiwayatAmpss } from '@/lib/ampss-parse'
import { RIWAYAT_PER_HALAMAN } from '@/lib/portal-egress'

function rupiah(nilai: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(nilai)
}

export function RiwayatPembayaranAmpss({ rows }: { rows: RiwayatAmpss[] }) {
  const [hal, setHal] = useState(1)
  const perHal = RIWAYAT_PER_HALAMAN
  const maxHal = Math.max(1, Math.ceil(rows.length / perHal))
  const halAman = Math.min(hal, maxHal)

  const potong = useMemo(() => {
    const awal = (halAman - 1) * perHal
    return rows.slice(awal, awal + perHal)
  }, [rows, halAman, perHal])

  if (rows.length === 0) {
    return <p className="mt-2 text-sm text-muted-foreground">Belum ada pembayaran tercatat.</p>
  }

  return (
    <div>
    <table className="mt-2 w-full min-w-[520px] text-left text-sm">
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th className="border-b px-2 py-2 font-semibold">Tanggal</th>
          <th className="border-b px-2 py-2 font-semibold">Keterangan</th>
          <th className="border-b px-2 py-2 text-right font-semibold">Jumlah</th>
          <th className="border-b px-2 py-2 font-semibold">Status</th>
        </tr>
      </thead>
      <tbody>
        {potong.map((baris, indeks) => (
          <tr key={`${baris.tanggal}-${baris.keterangan}-${indeks}`}>
            <td className="border-b px-2 py-2">{baris.tanggal || '-'}</td>
            <td className="border-b px-2 py-2">
              {baris.keterangan}
              {baris.tapel ? <span className="mt-0.5 block text-[11px] text-muted-foreground">Tapel {baris.tapel}</span> : null}
            </td>
            <td className="border-b px-2 py-2 text-right tabular-nums">{rupiah(baris.jumlah)}</td>
            <td className="border-b px-2 py-2 text-xs font-semibold text-primary">{baris.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
    {maxHal > 1 ? (
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Halaman {halAman}/{maxHal} · {rows.length} pembayaran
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