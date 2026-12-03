/** Mode pemeliharaan: blokir portal dan kueri Supabase. */
export function pemeliharaanAktif() {
  return (
    process.env.NEXT_PUBLIC_MAINTENANCE_MODE === 'true' || process.env.MAINTENANCE_MODE === 'true'
  )
}

export const JUDUL_LAYAR_PEMELIHARAAN = 'Sedang Dalam Pemeliharaan Sistem'

export const KETERANGAN_LAYAR_PEMELIHARAAN =
  'Portal sedang diperbarui sementara. Silakan akses kembali beberapa saat lagi.'