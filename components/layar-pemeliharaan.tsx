import { JUDUL_LAYAR_PEMELIHARAAN, KETERANGAN_LAYAR_PEMELIHARAAN } from '@/lib/pemeliharaan'

export function LayarPemeliharaan() {
  return (
    <main className="flex min-h-[100dvh] w-full items-center justify-center bg-[#0f2e26] px-6 py-10">
      <div className="w-full max-w-md text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-200/80">Portal Wali Murid</p>
        <h1 className="mt-4 text-xl font-extrabold leading-snug text-white sm:text-2xl">{JUDUL_LAYAR_PEMELIHARAAN}</h1>
        <p className="mt-4 text-sm font-medium leading-relaxed text-emerald-50/90 sm:text-base">
          {KETERANGAN_LAYAR_PEMELIHARAAN}
        </p>
      </div>
    </main>
  )
}