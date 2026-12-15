'use client'

import type { ReactNode } from 'react'
import {
  kelasBadgeStatusPengajuan,
  labelStatusPengajuanKeringanan,
  pengajuanUtamaUntukTampilan,
  ringkasIsianRekomendasi,
  riwayatPengambilanRaporAsas,
  teksAlasanPenolakanPengajuan,
  type PengajuanKeringanan,
} from '@/lib/pengajuan-keringanan-tampilan'

function BlokAlasanPenolakan({ item }: { item: PengajuanKeringanan }) {
  if (item.statusPersetujuan !== 'ditolak') return null
  const alasan = teksAlasanPenolakanPengajuan(item)
  return (
    <div className="mt-3 rounded-xl border-2 border-red-400 bg-red-50 px-3 py-2.5 text-xs text-red-950">
      <p className="font-extrabold">Alasan penolakan dari Kepala Sekolah</p>
      <p className="mt-1.5 whitespace-pre-wrap leading-relaxed font-medium">
        {alasan || 'Tidak ada catatan tambahan dari sekolah.'}
      </p>
    </div>
  )
}

const LABEL_RINGKAS = [
  ['tanggal', 'Tanggal pengajuan'],
  ['jenis', 'Jenis kegiatan / keperluan'],
  ['tunggakan', 'Total tunggakan saat pengajuan'],
  ['cicilan', 'Cicilan setelah ASAS'],
  ['alasan', 'Alasan'],
  ['target', 'Target penyelesaian'],
] as const

export function RingkasanPengajuanRekomendasi({ item }: { item: PengajuanKeringanan }) {
  const ringkas = ringkasIsianRekomendasi(item)
  return (
    <dl className="mt-3 space-y-1.5 rounded-xl bg-white/80 px-3 py-2.5 text-xs text-slate-900">
      {LABEL_RINGKAS.map(([kunci, label]) => (
        <div key={kunci} className="grid gap-0.5 sm:grid-cols-[11.5rem_1fr] sm:gap-2">
          <dt className="font-semibold text-slate-600">{label}</dt>
          <dd className="font-medium leading-relaxed">{ringkas[kunci]}</dd>
        </div>
      ))}
    </dl>
  )
}

export function TombolSuratRekomendasi({
  pengajuan,
  onBuka,
}: {
  pengajuan: PengajuanKeringanan
  onBuka: (item: PengajuanKeringanan) => void
}) {
  if (pengajuan.statusPersetujuan === 'ditolak') {
    return <BlokAlasanPenolakan item={pengajuan} />
  }
  if (pengajuan.statusPersetujuan !== 'disetujui') {
    return (
      <p className="mt-2 text-[11px] font-medium text-slate-700">
        Surat rekomendasi dapat dibuka setelah Kepala Sekolah menyetujui pengajuan.
      </p>
    )
  }
  return (
    <button
      type="button"
      onClick={() => onBuka(pengajuan)}
      className="mt-3 inline-flex rounded-xl bg-emerald-700 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-emerald-800"
    >
      Buka Surat Rekomendasi
    </button>
  )
}

export function RiwayatPengajuanRekomendasi({
  daftar,
  padaId,
  onBukaSurat,
}: {
  daftar: PengajuanKeringanan[]
  /** Pengajuan utama yang sudah ditampilkan di atas (tidak diulang di riwayat). */
  padaId?: string
  onBukaSurat: (item: PengajuanKeringanan) => void
}) {
  const riwayat = riwayatPengambilanRaporAsas(daftar, padaId)
  if (riwayat.length === 0) return null
  return (
    <div className="mt-4">
      <p className="text-xs font-extrabold text-slate-800">Riwayat Pengambilan rapor ASAS</p>
      <ul className="mt-2 space-y-2">
        {riwayat.map((item) => {
          const ringkas = ringkasIsianRekomendasi(item)
          return (
            <li key={item.id || `${item.jenisKegiatan}-${item.dibuatPada}`} className="rounded-xl border bg-white px-3 py-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-extrabold text-slate-900">{ringkas.jenis}</p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${kelasBadgeStatusPengajuan(item.statusPersetujuan)}`}>
                  {labelStatusPengajuanKeringanan(item.statusPersetujuan)}
                </span>
              </div>
              <p className="mt-1 text-slate-600">Diajukan: {ringkas.tanggal}</p>
              <p className="text-slate-600">Tunggakan saat pengajuan: {ringkas.tunggakan}</p>
              <p className="text-slate-600">Cicilan setelah ASAS: {ringkas.cicilan}</p>
              <p className="text-slate-600">Target: {ringkas.target}</p>
              {item.statusPersetujuan === 'ditolak' ? <BlokAlasanPenolakan item={item} /> : null}
              {item.statusPersetujuan === 'disetujui' ? (
                <button
                  type="button"
                  onClick={() => onBukaSurat(item)}
                  className="mt-2 rounded-lg border border-emerald-700 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-950 hover:bg-emerald-100"
                >
                  Buka Surat Rekomendasi
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Isi kotak Permohonan Rekomendasi (Beranda & Keuangan). */
export function IsiPermohonanRekomendasi({
  daftar,
  pada,
  onBukaSurat,
  ajukan,
  tautanKeuangan,
}: {
  daftar: PengajuanKeringanan[]
  pada?: PengajuanKeringanan | null
  onBukaSurat: (item: PengajuanKeringanan) => void
  ajukan?: ReactNode
  tautanKeuangan?: ReactNode
}) {
  const utama = pada ?? pengajuanUtamaUntukTampilan(daftar)
  return (
    <>
      {utama ? (
        <>
          <p
            className={`mt-2 inline-block rounded-full px-2.5 py-1 text-sm font-extrabold leading-relaxed ${kelasBadgeStatusPengajuan(utama.statusPersetujuan)}`}
            role="status"
          >
            {labelStatusPengajuanKeringanan(utama.statusPersetujuan)}
          </p>
          <RingkasanPengajuanRekomendasi item={utama} />
          <TombolSuratRekomendasi pengajuan={utama} onBuka={onBukaSurat} />
        </>
      ) : (
        <p className="mt-2 text-xs font-medium leading-relaxed opacity-95">
          Ajukan rekomendasi pengambilan rapor agar ananda dapat mengambil rapor sesuai ketentuan sekolah.
        </p>
      )}
      {ajukan}
      {tautanKeuangan}
      <RiwayatPengajuanRekomendasi daftar={daftar} padaId={utama?.id} onBukaSurat={onBukaSurat} />
    </>
  )
}