-- Verifikasi video warga yang tampil di peta operasi (sama seperti laporan_kondisi).
alter table public.kiriman add column if not exists peta_status_verifikasi text not null default 'belum_diverifikasi'
  check (peta_status_verifikasi in ('belum_diverifikasi','terverifikasi','ditolak'));
alter table public.kiriman add column if not exists peta_diverifikasi_oleh text;
