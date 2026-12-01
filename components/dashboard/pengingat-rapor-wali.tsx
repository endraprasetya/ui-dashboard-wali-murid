'use client'

import {
  AKHIR_PENGINGAT_RAPOR_WIB,
  AWAL_PENGINGAT_RAPOR_WIB,
  DAFTAR_TUNGGAKAN_RAPOR_KEPSEK,
  JUDUL_BAGIAN_TUNGGAKAN_RAPOR_ASAS,
  KALIMAT_PENGAMBILAN_RAPOR_KEPSEK,
  PEMBUKA_PENGINGAT_RAPOR_ASAS,
  PENUTUP_PENGINGAT_RAPOR_ASAS,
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
          <li key={syarat} className="flex gap-2">
            <span className="w-5 shrink-0 tabular-nums">{indeks + 1}.</span>
            <span className="min-w-0 flex-1">{syarat}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 font-medium">{JUDUL_BAGIAN_TUNGGAKAN_RAPOR_ASAS}</p>
      <ol className="mt-2 list-none space-y-2 font-medium">
        {DAFTAR_TUNGGAKAN_RAPOR_KEPSEK.map((item, indeks) => (
          <li key={item} className="flex gap-2">
            <span className="w-5 shrink-0 tabular-nums">{indeks + 1}.</span>
            <span className="min-w-0 flex-1">{item}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 font-medium">{KALIMAT_PENGAMBILAN_RAPOR_KEPSEK}</p>
      <p className="mt-4 font-medium">{PENUTUP_PENGINGAT_RAPOR_ASAS}</p>
    </section>
  )
}