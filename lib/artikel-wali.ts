import { ARTIKEL_WALI, type ArtikelWali, type KategoriArtikelWali } from '@/data/articles'

const SEMUA_KATEGORI: KategoriArtikelWali[] = ['Apresiasi', 'Kegiatan', 'Edukasi']

function tanggalHari(iso = new Date()) {
  const d = iso instanceof Date ? iso : new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

function tanggalArtikel(nilai?: string | null) {
  if (!nilai) return ''
  return String(nilai).trim().slice(0, 10)
}

/** Aktif jika hari ini dalam rentang opsional startDate–endDate (inklusif). */
export function artikelTerjadwalAktif(artikel: ArtikelWali, saat = new Date()) {
  const hari = tanggalHari(saat)
  const mulai = tanggalArtikel(artikel.startDate)
  const selesai = tanggalArtikel(artikel.endDate)
  if (mulai && hari < mulai) return false
  if (selesai && hari > selesai) return false
  return true
}

export function artikelDariSlug(slug: string) {
  return ARTIKEL_WALI.find((item) => item.slug === slug) ?? null
}

export function artikelDiurutkanBaru(daftar: ArtikelWali[] = ARTIKEL_WALI) {
  return [...daftar]
    .filter(artikelTerjadwalAktif)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title, 'id'))
}

/** Satu artikel untuk Beranda: featured aktif dulu, lalu publishedAt terbaru. */
export function artikelUntukBeranda(daftar: ArtikelWali[] = ARTIKEL_WALI) {
  const aktif = daftar.filter(artikelTerjadwalAktif)
  const featured = aktif
    .filter((item) => item.featuredOnHome)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  if (featured[0]) return featured[0]
  return artikelDiurutkanBaru(aktif)[0] ?? null
}

export function teksPencarianArtikel(artikel: ArtikelWali) {
  const blok = artikel.body
    .map((b) => {
      if (b.jenis === 'paragraf') return b.teks
      if (b.jenis === 'penegasan') return b.teks
      if (b.jenis === 'paragraf-kutipan') return `${b.sebelum}${b.kutipan}${b.sesudah}`
      return b.item.map((row) => `${row.label} ${row.teks}`).join(' ')
    })
    .join(' ')
  return [artikel.title, artikel.summary, artikel.eyebrow, artikel.category, blok].filter(Boolean).join(' ')
}

export function filterArtikel(
  daftar: ArtikelWali[],
  opsi: { q?: string; kategori?: KategoriArtikelWali | 'Semua' },
) {
  const kueri = String(opsi.q || '')
    .trim()
    .toLowerCase()
  const kat = opsi.kategori && opsi.kategori !== 'Semua' ? opsi.kategori : null

  return daftar.filter((artikel) => {
    if (kat && artikel.category !== kat) return false
    if (!kueri) return true
    return teksPencarianArtikel(artikel).toLowerCase().includes(kueri)
  })
}

export function formatTanggalArtikel(iso: string) {
  const waktu = Date.parse(`${tanggalArtikel(iso)}T12:00:00+07:00`)
  if (!Number.isFinite(waktu)) return iso
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(
    new Date(waktu),
  )
}

export { ARTIKEL_WALI, SEMUA_KATEGORI }
export type { ArtikelWali, KategoriArtikelWali }