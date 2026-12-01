-- The Drying Memories: CMS sederhana, kiriman video warga, draf posting.
-- Semua akses lewat server (service role). RLS aktif tanpa policy publik,
-- jadi kunci anon tidak bisa membaca atau menulis tabel mana pun.

create extension if not exists pgcrypto;

create table if not exists public.jadwal (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tanggal date not null,
  jam text,
  kota text not null,
  tempat text not null,
  penyelenggara text,
  tautan text,
  catatan text,
  terbit boolean not null default true
);

create table if not exists public.kampanye (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nama text not null,
  tujuan text,
  audiens text,
  pesan_kunci text,
  nada text,
  mulai date,
  selesai date,
  aktif boolean not null default true,
  catatan text
);

create table if not exists public.rencana_konten (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tanggal date,
  platform text not null default 'instagram',
  format text,
  pilar text,
  judul text not null,
  ringkasan text,
  status text not null default 'ide' check (status in ('ide','draf','siap','terbit')),
  kampanye_id uuid references public.kampanye(id) on delete set null
);

create table if not exists public.kiriman (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nama text not null,
  kontak text not null,
  lokasi text,
  tentang text,
  cerita text,
  video_path text,
  persetujuan boolean not null default false,
  tampil_nama boolean not null default false,
  durasi_detik integer check (durasi_detik is null or durasi_detik <= 181),
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  catatan_kurator text
);

create table if not exists public.posting (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  platform text not null default 'instagram',
  caption text not null,
  saran_visual text,
  gambar_url text,
  jadwal_terbit timestamptz,
  status text not null default 'draf' check (status in ('draf','disetujui','terbit','gagal')),
  sumber text,
  kampanye_id uuid references public.kampanye(id) on delete set null,
  ig_media_id text,
  galat text,
  disetujui_at timestamptz
);

create index if not exists jadwal_tanggal_idx on public.jadwal (tanggal);
create index if not exists kiriman_status_idx on public.kiriman (status, created_at desc);
create index if not exists posting_status_idx on public.posting (status, jadwal_terbit);

alter table public.jadwal enable row level security;
alter table public.kampanye enable row level security;
alter table public.rencana_konten enable row level security;
alter table public.kiriman enable row level security;
alter table public.posting enable row level security;

-- Bucket privat untuk video warga. Unggahan memakai signed upload URL dari server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kiriman-video', 'kiriman-video', false, 209715200,
        array['video/mp4','video/quicktime','video/webm','video/3gpp','video/x-m4v'])
on conflict (id) do nothing;
