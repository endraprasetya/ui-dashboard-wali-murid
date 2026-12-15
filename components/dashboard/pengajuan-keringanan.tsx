'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, FileText, X } from 'lucide-react'
import { kirimPengajuanKeringanan } from '@/lib/keringanan-actions'
import { PratinjauSuratRekomendasi } from '@/components/dashboard/pratinjau-surat-keringanan'
import { IsiPermohonanRekomendasi } from '@/components/dashboard/ringkasan-pengajuan-rekomendasi'
import {
  bolehTampilTombolAjukanKegiatan,
  JENIS_KEGIATAN_AKTIF_PENGAJUAN,
  JENIS_KEGIATAN_PENGAJUAN,
  jenisKegiatanDapatDipilih,
  jenisKegiatanSudahDiajukan,
  judulPengajuanKegiatan,
  opsiJenisKegiatanTerdisable,
  pengajuanUtamaUntukTampilan,
  judulPertanyaanCicilan,
  labelOpsiJenisKegiatan,
  OPSI_CICILAN_NOMINAL_LAINNYA,
  OPSI_CICILAN_PASCA_ASAS,
  angkaTunggakanAktif,
  rupiahKeringanan,
  tanggalLokalJakarta,
  validasiFormAjukanKegiatan,
  type PengajuanKeringanan,
} from '@/lib/pengajuan-keringanan-tampilan'

function ModalKonfirmasi({
  judul,
  pesan,
  onTutup,
}: {
  judul: string
  pesan: string
  onTutup: () => void
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-card p-5 shadow-xl">
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="size-6" aria-hidden="true" />
          <h2 className="text-base font-bold text-foreground">{judul}</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pesan}</p>
        <button
          type="button"
          onClick={onTutup}
          className="mt-4 w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground"
        >
          Mengerti
        </button>
      </div>
    </div>
  )
}


export function ModalAjukanKegiatan({
  buka,
  tunggakan,
  namaSiswa,
  namaWaliAwal = '',
  noWaAwal = '',
  daftarPengajuan = [],
  onTutup,
  onSukses,
}: {
  buka: boolean
  tunggakan: number
  namaSiswa: string
  namaWaliAwal?: string
  noWaAwal?: string
  daftarPengajuan?: PengajuanKeringanan[]
  onTutup: () => void
  onSukses: (pengajuan?: PengajuanKeringanan | null) => void
}) {
  const [jenis, setJenis] = useState('')
  const [namaWali, setNamaWali] = useState(namaWaliAwal)
  const [noWa, setNoWa] = useState(noWaAwal)
  const [alasanBelumLunas, setAlasanBelumLunas] = useState('')
  const [pilihanCicilan, setPilihanCicilan] = useState('')
  const [nominalLainnya, setNominalLainnya] = useState('')
  const [rencanaPenyelesaian, setRencanaPenyelesaian] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [galat, setGalat] = useState('')

  const totalTunggakan = useMemo(() => angkaTunggakanAktif(tunggakan), [tunggakan])
  const riwayat = useMemo(() => daftarPengajuan.filter(Boolean), [daftarPengajuan])
  const opsiTersedia = useMemo(() => jenisKegiatanDapatDipilih(riwayat), [riwayat])

  useEffect(() => {
    if (!buka) return
    if (jenisKegiatanDapatDipilih(riwayat)) {
      setJenis(JENIS_KEGIATAN_AKTIF_PENGAJUAN)
    } else {
      setJenis('')
    }
  }, [buka, riwayat])

  useEffect(() => {
    if (!buka || !jenis) return
    if (jenisKegiatanSudahDiajukan(riwayat, jenis) || opsiJenisKegiatanTerdisable(jenis as (typeof JENIS_KEGIATAN_PENGAJUAN)[number], riwayat)) {
      setJenis('')
    }
  }, [buka, jenis, riwayat])

  if (!buka) return null

  const kirim = async (event: FormEvent) => {
    event.preventDefault()
    setMenyimpan(true)
    setGalat('')
    if (!jenis || jenisKegiatanSudahDiajukan(riwayat, jenis)) {
      setGalat('Jenis kegiatan ini sudah diajukan atau belum dipilih.')
      setMenyimpan(false)
      return
    }
    if (!opsiTersedia) {
      setGalat('Semua jenis kegiatan sudah pernah diajukan.')
      setMenyimpan(false)
      return
    }
    const pesanValidasi = validasiFormAjukanKegiatan({
      jenisKegiatan: jenis,
      namaWaliMurid: namaWali,
      noWaAktif: noWa,
      alasanBelumLunas,
      pilihanCicilan,
      nominalCicilanLainnya: nominalLainnya,
      rencanaPenyelesaian,
    })
    if (pesanValidasi) {
      setGalat(pesanValidasi)
      setMenyimpan(false)
      return
    }
    const hasil = await kirimPengajuanKeringanan({
      jenisKegiatan: jenis,
      nominalTunggakan: totalTunggakan,
      namaWaliMurid: namaWali.trim(),
      noWaAktif: noWa,
      alasanBelumLunas: alasanBelumLunas.trim(),
      pilihanCicilan,
      nominalCicilanLainnya: nominalLainnya,
      rencanaPenyelesaian: rencanaPenyelesaian.trim(),
    })
    setMenyimpan(false)
    if (hasil.error) {
      setGalat(hasil.error)
      return
    }
    setJenis('')
    setNamaWali(namaWaliAwal)
    setNoWa(noWaAwal)
    setAlasanBelumLunas('')
    setPilihanCicilan('')
    setNominalLainnya('')
    setRencanaPenyelesaian('')
    onTutup()
    onSukses(hasil.pengajuan)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-card p-5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold leading-snug text-foreground">Ajukan mengikuti kegiatan</h2>
          <button type="button" onClick={onTutup} className="rounded-lg p-1 text-muted-foreground hover:bg-muted" aria-label="Tutup">
            <X className="size-5" />
          </button>
        </div>
        <form onSubmit={(e) => void kirim(e)} className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Total Tunggakan</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">{rupiahKeringanan(totalTunggakan)}</p>
          </div>
          <label className="block text-xs font-semibold text-foreground">
            Jenis Kegiatan / Keperluan
            <select
              required
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
            >
              <option value="">Pilih jenis kegiatan</option>
              {JENIS_KEGIATAN_PENGAJUAN.map((opsi) => {
                const nonaktif = opsiJenisKegiatanTerdisable(opsi, riwayat)
                return (
                  <option key={opsi} value={opsi} disabled={nonaktif}>
                    {labelOpsiJenisKegiatan(opsi, riwayat)}
                  </option>
                )
              })}
            </select>
            {opsiTersedia ? (
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                Saat ini hanya <span className="font-bold text-foreground">Pengambilan rapor ASAS</span> yang dapat diajukan.
              </p>
            ) : null}
            {!opsiTersedia ? (
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                Pengajuan Pengambilan rapor ASAS sudah pernah diajukan. Pantau status pada riwayat di bawah.
              </p>
            ) : null}
          </label>
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-3">
            <legend className="px-1 text-xs font-extrabold uppercase tracking-wide text-slate-700">A. Identitas wali murid</legend>
            <label className="block text-xs font-semibold text-foreground">
              Nama wali murid
              <input
                required
                value={namaWali}
                onChange={(e) => setNamaWali(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              Nomor WhatsApp aktif
              <input
                type="tel"
                required
                value={noWa}
                onChange={(e) => setNoWa(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
              />
            </label>
          </fieldset>
          <label className="block text-xs font-semibold text-foreground">
            B. Apa alasan Bapak/Ibu belum dapat menyelesaikan administrasi sekolah sampai saat ini?
            <textarea
              required
              value={alasanBelumLunas}
              onChange={(e) => setAlasanBelumLunas(e.target.value)}
              rows={3}
              maxLength={2000}
              className="mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
            />
          </label>
          <fieldset className="space-y-2 rounded-xl border border-slate-200 p-3">
            <legend className="px-1 text-xs font-semibold leading-snug text-foreground">
              C. {judulPertanyaanCicilan(namaSiswa)}
            </legend>
            {OPSI_CICILAN_PASCA_ASAS.map((opsi) => (
              <label key={opsi} className="flex items-start gap-2 text-sm">
                <input
                  type="radio"
                  name="cicilan-pasca-asas"
                  required={!pilihanCicilan}
                  checked={pilihanCicilan === opsi}
                  onChange={() => setPilihanCicilan(opsi)}
                  className="mt-1"
                />
                <span>{opsi}</span>
              </label>
            ))}
            <label className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                name="cicilan-pasca-asas"
                checked={pilihanCicilan === OPSI_CICILAN_NOMINAL_LAINNYA}
                onChange={() => setPilihanCicilan(OPSI_CICILAN_NOMINAL_LAINNYA)}
                className="mt-1"
              />
              <span className="w-full">
                {OPSI_CICILAN_NOMINAL_LAINNYA}
                {pilihanCicilan === OPSI_CICILAN_NOMINAL_LAINNYA ? (
                  <input
                    required
                    inputMode="numeric"
                    value={nominalLainnya}
                    onChange={(e) => setNominalLainnya(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="Masukkan nominal"
                    className="mt-2 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  />
                ) : null}
              </span>
            </label>
          </fieldset>
          <label className="block text-xs font-semibold text-foreground">
            D. Kapan Bapak/Ibu berencana menyelesaikan sisa kewajiban administrasi sekolah?
            <input
              type="date"
              required
              value={rencanaPenyelesaian}
              min={tanggalLokalJakarta()}
              onChange={(e) => setRencanaPenyelesaian(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
            />
          </label>
          {galat ? <p className="text-xs text-destructive">{galat}</p> : null}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onTutup} className="flex-1 rounded-xl border py-2.5 text-sm font-semibold">
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan || !opsiTersedia}
              className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {menyimpan ? 'Mengirim...' : 'Kirim pengajuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function TombolAjukanKeringanan({
  tunggakan,
  yatim,
  pengajuan,
  daftar = [],
  namaSiswa,
  namaWaliAwal = '',
  noWaAwal = '',
}: {
  tunggakan: number
  yatim?: boolean
  pengajuan: PengajuanKeringanan | null
  daftar?: PengajuanKeringanan[]
  namaSiswa: string
  namaWaliAwal?: string
  noWaAwal?: string
}) {
  const router = useRouter()
  const [modal, setModal] = useState(false)
  const [galat, setGalat] = useState('')
  const [konfirmasiAwal, setKonfirmasiAwal] = useState(false)
  const [pratinjau, setPratinjau] = useState<PengajuanKeringanan | null>(null)
  const [lokal, setLokal] = useState<PengajuanKeringanan[]>([])

  const riwayat = useMemo(() => {
    const gabung = [...lokal, ...daftar, pengajuan].filter((item): item is PengajuanKeringanan => Boolean(item))
    const unik = new Map<string, PengajuanKeringanan>()
    for (const item of gabung) {
      const kunci = item.id || `${item.jenisKegiatan}-${item.dibuatPada}`
      if (!unik.has(kunci)) unik.set(kunci, item)
    }
    return [...unik.values()].sort((a, b) => b.dibuatPada.localeCompare(a.dibuatPada))
  }, [daftar, lokal, pengajuan])
  const terkini = pengajuanUtamaUntukTampilan(riwayat) ?? pengajuan
  const bolehAjukan = bolehTampilTombolAjukanKegiatan({ belumTerbayar: tunggakan, yatim })
  const judulKartu = judulPengajuanKegiatan(terkini?.jenisKegiatan || 'Pengambilan rapor ASAS')
  const adaPengajuan = riwayat.length > 0

  const tutupKonfirmasiAwal = () => {
    setKonfirmasiAwal(false)
    router.refresh()
  }

  if (!adaPengajuan && (yatim || (!bolehAjukan && tunggakan <= 0))) return null

  return (
    <>
      <div id="keringanan" className="mt-5 scroll-mt-24 rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
        <div className="flex items-start gap-2">
          <FileText className="mt-0.5 size-4 shrink-0 text-sky-800" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-foreground">{judulKartu}</p>
            <IsiPermohonanRekomendasi
              daftar={riwayat}
              pada={terkini}
              onBukaSurat={setPratinjau}
              ajukan={
                bolehAjukan ? (
                  <button
                    type="button"
                    onClick={() => setModal(true)}
                    className="mt-3 w-full whitespace-normal rounded-xl bg-sky-800 px-4 py-2.5 text-center text-sm font-bold leading-snug text-white transition hover:bg-sky-900 sm:w-auto"
                  >
                    Ajukan
                  </button>
                ) : undefined
              }
            />
            {galat && !modal ? <p className="mt-2 text-xs text-destructive">{galat}</p> : null}
          </div>
        </div>
      </div>

      {konfirmasiAwal ? (
        <ModalKonfirmasi
          judul="Pengajuan berhasil dikirim"
          pesan="Pengajuan mengikuti kegiatan telah terkirim dan sedang menunggu pemeriksaan/persetujuan Kepala Sekolah."
          onTutup={tutupKonfirmasiAwal}
        />
      ) : null}

      {pratinjau ? <PratinjauSuratRekomendasi pengajuan={pratinjau} onTutup={() => setPratinjau(null)} /> : null}

      <ModalAjukanKegiatan
        buka={modal}
        tunggakan={tunggakan}
        namaSiswa={namaSiswa}
        namaWaliAwal={namaWaliAwal}
        noWaAwal={noWaAwal}
        daftarPengajuan={riwayat}
        onTutup={() => setModal(false)}
        onSukses={(hasil) => {
          if (hasil?.id) setLokal((sekarang) => [hasil, ...sekarang])
          setModal(false)
          setKonfirmasiAwal(true)
        }}
      />
    </>
  )
}