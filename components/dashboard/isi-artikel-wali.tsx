'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import type { ArtikelWali } from '@/data/articles'

function kelasLabel(warna?: 'hijau' | 'amber') {
  if (warna === 'amber') return 'font-semibold text-amber-900'
  return 'font-semibold text-emerald-900'
}

export function IsiArtikelWali({
  body,
  className = 'space-y-4 text-[15px] leading-relaxed text-slate-900 sm:text-base sm:leading-7',
}: {
  body: ArtikelWali['body']
  className?: string
}) {
  return (
    <div className={className}>
      {body.map((blok, indeks) => {
        if (blok.jenis === 'paragraf') {
          return (
            <p key={indeks} className={blok.tebal ? 'font-medium text-slate-800' : 'text-slate-800'}>
              {blok.teks}
            </p>
          )
        }
        if (blok.jenis === 'bullet') {
          return (
            <ul key={indeks} className="list-disc space-y-3 pl-5 marker:text-emerald-700">
              {blok.item.map((row) => (
                <li key={row.label}>
                  <em className={kelasLabel(row.warnaLabel)}>{row.label}</em> {row.teks}
                </li>
              ))}
            </ul>
          )
        }
        if (blok.jenis === 'paragraf-kutipan') {
          return (
            <p key={indeks} className="text-slate-800">
              {blok.sebelum}
              <em className="font-medium">&ldquo;{blok.kutipan}&rdquo;</em>
              {blok.sesudah}
            </p>
          )
        }
        return (
          <p
            key={indeks}
            className="rounded-xl border-l-4 border-emerald-600 bg-emerald-50 px-4 py-3 text-[15px] font-medium italic leading-relaxed text-emerald-950 sm:text-base"
          >
            {blok.teks}
          </p>
        )
      })}
    </div>
  )
}

export function GambarArtikelWali({
  gambar,
  mode = 'ringkas',
}: {
  gambar: NonNullable<ArtikelWali['gambar']>
  mode?: 'ringkas' | 'penuh'
}) {
  const [zoom, setZoom] = useState(false)
  const ringkas = mode === 'ringkas'

  return (
  <>
      <div className={ringkas ? 'mt-5 border-t border-emerald-100 pt-4' : ''}>
        {ringkas && gambar.label ? (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{gambar.label}</p>
        ) : null}
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="group relative block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label={`Perbesar ${gambar.alt}`}
        >
          <Image
            src={gambar.src}
            alt={gambar.alt}
            width={1200}
            height={800}
            className={
              ringkas
                ? 'max-h-48 w-full object-cover object-center sm:max-h-56'
                : 'h-auto w-full object-contain'
            }
            sizes="(max-width: 768px) 100vw, 720px"
          />
          {ringkas ? (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              <Maximize2 className="size-3.5" aria-hidden="true" />
              Perbesar
            </span>
          ) : null}
        </button>
      </div>
      {zoom ? <ModalGambarArtikel gambar={gambar} onTutup={() => setZoom(false)} /> : null}
    </>
  )
}

function ModalGambarArtikel({
  gambar,
  onTutup,
}: {
  gambar: NonNullable<ArtikelWali['gambar']>
  onTutup: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={gambar.alt}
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
          src={gambar.src}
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