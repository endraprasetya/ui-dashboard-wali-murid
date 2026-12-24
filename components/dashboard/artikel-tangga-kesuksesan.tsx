'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Maximize2, X } from 'lucide-react'

const GAMBAR = '/tangga-kesuksesan-akhirat.png'

export function ArtikelTanggaKesuksesan() {
  const [zoom, setZoom] = useState(false)

  return (
    <section
      aria-labelledby="judul-tangga-kesuksesan"
      className="rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Tangga Kesuksesan</p>
      <h2
        id="judul-tangga-kesuksesan"
        className="mt-2 text-balance text-base font-extrabold uppercase leading-snug tracking-tight text-emerald-950 sm:text-lg"
      >
        Kesuksesan memiliki fase dan ukurannya masing-masing
      </h2>

      <IsiArtikel />

      <div className="mt-5 border-t border-emerald-100 pt-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Infografis</p>
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="group relative block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label="Perbesar infografis Tangga Kesuksesan"
        >
          <Image
            src={GAMBAR}
            alt="Infografis Tangga Kesuksesan: pelajar, pekerja, dan kehidupan akhirat"
            width={1200}
            height={800}
            className="max-h-48 w-full object-cover object-center sm:max-h-56"
            sizes="(max-width: 768px) 100vw, 640px"
          />
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            <Maximize2 className="size-3.5" aria-hidden="true" />
            Perbesar
          </span>
        </button>
      </div>

      {zoom ? <ModalGambar onTutup={() => setZoom(false)} /> : null}
    </section>
  )
}

function IsiArtikel() {
  return (
    <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-900 sm:text-base sm:leading-7">
      <p className="font-medium text-slate-800">
        Kesuksesan memiliki bentuk berbeda pada setiap fase kehidupan.
      </p>
      <ul className="list-disc space-y-3 pl-5 marker:text-emerald-700">
        <li>
          <em className="font-semibold text-emerald-900">Sebagai pelajar:</em> bersungguh-sungguh menuntut ilmu,
          berprestasi sesuai potensi, mengamalkan ilmu, serta berakhlak baik.
        </li>
        <li>
          <em className="font-semibold text-amber-900">Sebagai pekerja dan anggota masyarakat:</em> memiliki penghasilan
          halal, mandiri, bertanggung jawab, berakhlak baik, dan bermanfaat bagi sesama.
        </li>
        <li>
          <em className="font-semibold text-emerald-900">Dalam kehidupan akhirat:</em> memperoleh keridaan Allah,
          masuk surga, dan selamat dari api neraka.
        </li>
      </ul>
      <p className="text-slate-800">
        Ungkapan <em className="font-medium">&ldquo;Rangking tinggi belum tentu sukses di masa depan&rdquo;</em> memang
        benar, tetapi bukan berarti prestasi hari ini tidak penting. Setiap fase memiliki keberhasilan yang patut
        diperjuangkan, dengan tetap menjadikan keridaan Allah dan akhirat sebagai tujuan utama.
      </p>
      <p className="rounded-xl border-l-4 border-emerald-600 bg-emerald-50 px-4 py-3 text-[15px] font-medium italic leading-relaxed text-emerald-950 sm:text-base">
        Jangan meremehkan keberhasilan hari ini hanya karena bukan jaminan keberhasilan esok hari. Maksimalkan setiap
        fase kehidupan sebagai bagian dari perjalanan menuju kesuksesan akhirat.
      </p>
    </div>
  )
}

function ModalGambar({ onTutup }: { onTutup: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau infografis Tangga Kesuksesan"
      onClick={onTutup}
    >
      <button
        type="button"
        onClick={onTutup}
        className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
        aria-label="Tutup"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
      <div className="max-h-full max-w-4xl overflow-auto" onClick={(e) => e.stopPropagation()}>
        <Image
          src={GAMBAR}
          alt=""
          width={1600}
          height={1067}
          className="h-auto w-full max-w-[min(100vw-1.5rem,960px)] rounded-lg object-contain"
          sizes="100vw"
        />
      </div>
    </div>
  )
}