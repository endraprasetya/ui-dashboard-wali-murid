/** Kategori artikel Portal Wali (statis, tanpa Supabase). */
export type KategoriArtikelWali = 'Apresiasi' | 'Kegiatan' | 'Edukasi'

export type ItemBulletArtikel = {
  label: string
  teks: string
  warnaLabel?: 'hijau' | 'amber'
}

export type BlokArtikelWali =
  | { jenis: 'paragraf'; teks: string; tebal?: boolean }
  | { jenis: 'bullet'; item: ItemBulletArtikel[] }
  | {
      jenis: 'paragraf-kutipan'
      sebelum: string
      kutipan: string
      sesudah: string
    }
  | { jenis: 'penegasan'; teks: string }

export type GambarArtikelWali = {
  src: string
  alt: string
  label?: string
}

/**
 * Artikel statis Portal Wali.
 *
 * `startDate` / `endDate` (ISO `YYYY-MM-DD`, opsional): bila diisi nanti, artikel hanya tampil
 * di Beranda/daftar saat tanggal hari ini berada dalam rentang (inklusif). Kosong/null = selalu aktif.
 */
export type ArtikelWali = {
  id: string
  slug: string
  eyebrow?: string
  title: string
  summary: string
  category: KategoriArtikelWali
  publishedAt: string
  startDate?: string | null
  endDate?: string | null
  featuredOnHome?: boolean
  gambar?: GambarArtikelWali
  body: BlokArtikelWali[]
}

export const ARTIKEL_WALI: ArtikelWali[] = [
  {
    id: 'tangga-kesuksesan-akhirat',
    slug: 'kesuksesan-memiliki-fase-dan-ukurannya',
    eyebrow: 'Tangga Kesuksesan',
    title: 'KESUKSESAN MEMILIKI FASE DAN UKURANNYA MASING-MASING',
    summary:
      'Kesuksesan berbeda tiap fase kehidupan—pelajar, pekerja, hingga akhirat—dengan keridaan Allah sebagai tujuan utama.',
    category: 'Edukasi',
    publishedAt: '2026-12-24',
    startDate: null,
    endDate: null,
    featuredOnHome: true,
    gambar: {
      src: '/tangga-kesuksesan-akhirat.png',
      alt: 'Infografis Tangga Kesuksesan: pelajar, pekerja, dan kehidupan akhirat',
      label: 'Infografis',
    },
    body: [
      { jenis: 'paragraf', teks: 'Kesuksesan memiliki bentuk berbeda pada setiap fase kehidupan.', tebal: true },
      {
        jenis: 'bullet',
        item: [
          {
            label: 'Sebagai pelajar:',
            teks: 'bersungguh-sungguh menuntut ilmu, berprestasi sesuai potensi, mengamalkan ilmu, serta berakhlak baik.',
            warnaLabel: 'hijau',
          },
          {
            label: 'Sebagai pekerja dan anggota masyarakat:',
            teks: 'memiliki penghasilan halal, mandiri, bertanggung jawab, berakhlak baik, dan bermanfaat bagi sesama.',
            warnaLabel: 'amber',
          },
          {
            label: 'Dalam kehidupan akhirat:',
            teks: 'memperoleh keridaan Allah, masuk surga, dan selamat dari api neraka.',
            warnaLabel: 'hijau',
          },
        ],
      },
      {
        jenis: 'paragraf-kutipan',
        sebelum: 'Ungkapan ',
        kutipan: 'Rangking tinggi belum tentu sukses di masa depan',
        sesudah:
          ' memang benar, tetapi bukan berarti prestasi hari ini tidak penting. Setiap fase memiliki keberhasilan yang patut diperjuangkan, dengan tetap menjadikan keridaan Allah dan akhirat sebagai tujuan utama.',
      },
      {
        jenis: 'penegasan',
        teks: 'Jangan meremehkan keberhasilan hari ini hanya karena bukan jaminan keberhasilan esok hari. Maksimalkan setiap fase kehidupan sebagai bagian dari perjalanan menuju kesuksesan akhirat.',
      },
    ],
  },
  {
    id: 'contoh-arsip-artikel',
    slug: 'contoh-struktur-artikel-arsip',
    eyebrow: 'Contoh arsip',
    title: 'CONTOH STRUKTUR ARTIKEL ARSIP',
    summary:
      'Kerangka contoh untuk artikel Apresiasi, Kegiatan, atau Edukasi yang akan ditambahkan di kemudian hari.',
    category: 'Kegiatan',
    publishedAt: '2026-06-15',
    startDate: null,
    endDate: null,
    featuredOnHome: false,
    body: [
      {
        jenis: 'paragraf',
        teks: 'Artikel ini hanya contoh struktur data. Isi dapat diganti atau dihapus saat artikel resmi ditambahkan ke file data/articles.ts.',
      },
    ],
  },
]