-- Arsip warga: cerita publik dipisah dari catatan verifikasi, dan tiap video punya sampul.
alter table public.kiriman add column if not exists catatan_verifikasi text;
alter table public.kiriman add column if not exists poster_url text;
comment on column public.kiriman.cerita is 'Cerita publik, tampil di arsip warga. Jangan isi koordinat, sumber, atau nama berkas.';
comment on column public.kiriman.catatan_verifikasi is 'Catatan internal tim: sumber, metadata, koordinat, nama berkas. Tidak pernah tampil di situs.';
comment on column public.kiriman.poster_url is 'Gambar sampul video di arsip warga.';
