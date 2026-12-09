-- Laporan kondisi dari warga untuk peta operasi daerah terisolasi Aceh
-- (repo piygmalion/aceh-terisolasi). Rancangan: docs/rancangan-unggah-laporan-warga.md di repo itu.
-- Alur: warga kirim lewat /lapor (status "menunggu") -> tim menyaring di /admin/laporan ("tampil" atau "ditolak")
-- -> /api/laporan/publik mengekspor yang "tampil" (kolom publik saja) -> workflow di aceh-terisolasi menariknya.
-- Akses hanya lewat server (service role); RLS aktif tanpa policy publik.

create table if not exists public.laporan_kondisi (
  id uuid primary key default gen_random_uuid(),
  id_klien uuid not null unique,              -- dibuat perangkat; kirim ulang tidak tercatat ganda
  id_publik text unique,                      -- tdm-2026-12-10-0001, diisi saat pertama kali ditampilkan
  created_at timestamptz not null default now(),
  kategori text not null check (kategori in ('akses','banjir_longsor','kebutuhan','bangunan','kesehatan','lainnya')),
  uraian text not null,                       -- kata-kata asli warga, tidak pernah diekspor
  uraian_publik text,                         -- versi yang disunting tim; bila kosong dipakai uraian
  waktu_kejadian timestamptz not null,
  lng double precision not null,
  lat double precision not null,
  area_id text,                               -- id daerah dari aceh-terisolasi (kabupaten/kecamatan/desa)
  kontak text,                                -- opsional, privat
  hash_ip text,                               -- untuk batas laju; bukan IP mentah
  persetujuan boolean not null default false,
  status text not null default 'menunggu' check (status in ('menunggu','tampil','ditolak')),
  ditampilkan_at timestamptz,
  status_verifikasi text not null default 'belum_diverifikasi'
    check (status_verifikasi in ('belum_diverifikasi','terverifikasi','ditolak')),
  diverifikasi_oleh text,                     -- nama tim atau lembaga, bukan perorangan
  catatan_petugas text
);

create index if not exists laporan_kondisi_status_idx on public.laporan_kondisi (status, created_at desc);
create index if not exists laporan_kondisi_ip_idx on public.laporan_kondisi (hash_ip, created_at desc);
alter table public.laporan_kondisi enable row level security;

-- Video warga yang disetujui juga bisa tampil di peta operasi bila tim memberi titik dan kategori.
alter table public.kiriman add column if not exists tampil_di_peta boolean not null default false;
alter table public.kiriman add column if not exists peta_kategori text
  check (peta_kategori is null or peta_kategori in ('akses','banjir_longsor','kebutuhan','bangunan','kesehatan','lainnya'));
alter table public.kiriman add column if not exists peta_lng double precision;
alter table public.kiriman add column if not exists peta_lat double precision;
alter table public.kiriman add column if not exists peta_area_id text;
alter table public.kiriman add column if not exists peta_waktu_kejadian timestamptz;
alter table public.kiriman add column if not exists peta_uraian text;
