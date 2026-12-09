'use client'

import {
  AKHIR_PENGINGAT_RAPOR_WIB,
  AWAL_PENGINGAT_RAPOR_WIB,
  KETENTUAN_TAMBAHAN_PENGAMBILAN_RAPOR,
  PEMBUKA_PENGINGAT_RAPOR_ASAS,
  SYARAT_PENGAMBILAN_RAPOR_ASAS,
} from '@/lib/pengingat-rapor'
import { gunakanJadwalBannerWib } from '@/lib/jadwal-banner-wib-client'

export function PengingatRaporWali() {
  const tampil = gunakanJadwalBannerWib({
    awal: AWAL_PENGINGAT_RAPOR_WIB,
    akhir: AKHIR_PENGINGAT_RAPOR_WIB,
  })

  if (!tampil) return null

  return (
    <section className="rounded-2xl border border-sky-300 bg-sky-50/90 p-4 text-sm leading-relaxed text-slate-900 shadow-sm sm:p-5">
      <p className="font-medium">{PEMBUKA_PENGINGAT_RAPOR_ASAS}</p>
      <ol className="mt-3 list-none space-y-2 font-medium">
        {SYARAT_PENGAMBILAN_RAPOR_ASAS.map((syarat, indeks) => (
          <li key={syarat} className="flex gap-2 pl-7">
            <span className="w-5 shrink-0 tabular-nums">{indeks + 1}.</span>
            <span className="min-w-0 flex-1">{syarat}</span>
          </li>
        ))}
        {KETENTUAN_TAMBAHAN_PENGAMBILAN_RAPOR.map((ketentuan) => (
          <li key={ketentuan.nomor} className="flex gap-2">
            <span className="w-5 shrink-0 tabular-nums">{ketentuan.nomor}</span>
            <span className="min-w-0 flex-1">{ketentuan.teks}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}