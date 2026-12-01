'use client'

import { useEffect, useState } from 'react'
import type { BatasJadwalBannerWib } from '@/lib/waktu-wib-banner'
import { bannerDalamRentangWib } from '@/lib/waktu-wib-banner'

function msHinggaBatasBerikutnya(sekarangMs: number, batas: BatasJadwalBannerWib) {
  const titik: number[] = []
  if (batas.awal) {
    const awal = Date.parse(batas.awal)
    if (awal > sekarangMs) titik.push(awal - sekarangMs)
  }
  if (batas.akhir) {
    const akhir = Date.parse(batas.akhir)
    if (akhir > sekarangMs) titik.push(akhir - sekarangMs)
  }
  if (titik.length === 0) return null
  return Math.min(Math.min(...titik), 2_000_000_000) + 500
}

/** Sinkronkan visibilitas banner dengan batas WIB (+07:00) dan segarkan otomatis saat batas lewat. */
export function gunakanJadwalBannerWib(batas: BatasJadwalBannerWib) {
  const [tampil, setTampil] = useState(() => bannerDalamRentangWib(new Date(), batas))

  useEffect(() => {
    const segarkan = () => setTampil(bannerDalamRentangWib(new Date(), batas))
    segarkan()
    const sisa = msHinggaBatasBerikutnya(Date.now(), batas)
    if (sisa == null) return
    const waktu = window.setTimeout(segarkan, sisa)
    return () => window.clearTimeout(waktu)
  }, [batas.awal, batas.akhir])

  return tampil
}