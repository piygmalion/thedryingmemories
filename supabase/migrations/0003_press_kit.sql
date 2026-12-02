-- Bucket publik untuk materi press kit (PDF, ZIP, poster, carousel, story, logo, foto).
-- Siapa pun boleh membaca/mengunduh lewat URL publik:
--   https://<proyek>.supabase.co/storage/v1/object/public/press-kit/<path>
-- Tidak ada policy tulis: unggahan hanya lewat server (service role), yaitu
-- panel /admin/press-kit atau scripts/unggah-press-kit.mjs.
insert into storage.buckets (id, name, public, file_size_limit)
values ('press-kit', 'press-kit', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit;
