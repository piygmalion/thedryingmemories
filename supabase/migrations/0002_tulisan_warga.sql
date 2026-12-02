-- Tulisan kiriman warga (dan tim) untuk laman Catatan.
-- Alur: menunggu -> disetujui (boleh disunting) -> terbit (tampil di /catatan). Bisa juga ditolak atau ditarik.
-- Akses hanya lewat server (service role); RLS aktif tanpa policy publik.

create table if not exists public.tulisan (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sumber text not null default 'warga' check (sumber in ('warga','tim')),
  nama text not null,
  kontak text,
  lokasi text,
  judul text not null,
  isi text not null,
  ringkas text,
  kategori text not null default 'Suara warga',
  sampul_url text,
  sampul_keterangan text,
  persetujuan boolean not null default false,
  tampil_nama boolean not null default false,
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','terbit','ditolak')),
  slug text unique,
  terbit_pada date,
  catatan_kurator text
);

create index if not exists tulisan_status_idx on public.tulisan (status, created_at desc);
alter table public.tulisan enable row level security;
