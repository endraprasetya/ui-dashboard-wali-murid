-- Portal Wali Murid · pola egress (tanpa mengubah NIS / filter unit):
-- 1) Setoran tahfidz/qiroah: filter id_siswa + kolom terbatas + range (lihat lib/queries.ts).
-- 2) Ringkasan tagihan AMPSS: cache in-memory per id_siswa di lib/ampss.ts (bukan edge CDN).
-- 3) Count head + pagination 30 baris untuk riwayat setoran (UI ?hal=).

-- Opsional: sinkron NIY Kepala Sekolah di tabel setting (sama dengan Portal Guru).
update public.setting
set niy = '19780520201307208'
where regexp_replace(lower(coalesce(nilai, '')), '[^a-z]', '', 'g') like '%srisunarkoutomo%'
   or coalesce(niy, '') ~* '197805202013\s*0?208';

notify pgrst, 'reload schema';