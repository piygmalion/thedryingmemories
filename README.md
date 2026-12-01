# The Drying Memories

Situs film dokumenter **Ketika Ingatan Mengering** (*The Drying Memory*), sebuah inisiatif HUMANSIGHT. Arsip warga untuk merawat ingatan.

Next.js 16 (App Router) · dideploy di Vercel · domain `thedryingmemories.id`.

## Jalankan lokal

```bash
npm install
cp .env.example .env.local   # semua variabel opsional
npm run dev                  # http://localhost:3000
```

## Isi situs

- Teks halaman, tim, tautan: `content/situs.json`. Lihat `content/README.md`.
- Tanpa Supabase, jadwal dan arsip warga dibaca dari `content/jadwal.json` dan `content/arsip-warga.json`.

## Panel admin (`/admin`)

Butuh `ADMIN_PASSWORD` dan Supabase. Isinya:

| Menu | Fungsi |
|---|---|
| Jadwal pemutaran | Tambah/ubah pemutaran; langsung tampil di situs. Tombol "Buat draf posting" untuk pengumuman. |
| Strategi kampanye | Tujuan, audiens, pesan kunci, nada, periode. Dibaca agen setiap membuat draf. |
| Rencana konten | Kalender konten per platform/format/pilar dengan status ide → draf → siap → terbit. |
| Agen posting | Claude menulis draf caption + saran visual. **Tidak ada yang terbit tanpa persetujuan.** |
| Video warga | Kurasi kiriman video dari formulir "Ikut bergerak". Hanya yang disetujui tampil. |

### Alur posting

1. Agen membuat draf (status `draf`).
2. Admin mengedit caption, mengisi URL gambar, lalu **Setujui** (status `disetujui`). Mengubah isi setelah disetujui mengembalikannya ke `draf`.
3. Terbit ke Instagram lewat tombol **Terbitkan sekarang**, atau otomatis oleh Vercel Cron (`/api/cron/terbit`, setiap hari 08.00 WIB) untuk posting yang disetujui dan jadwal terbitnya sudah lewat.

Instagram butuh akun Bisnis/Kreator yang terhubung ke Halaman Facebook, plus `IG_USER_ID` dan `IG_ACCESS_TOKEN` (token jangka panjang dengan izin `instagram_content_publish`).

## Supabase

Jalankan `supabase/migrations/0001_cms.sql` di proyek Supabase (SQL editor atau `supabase db push`). Semua tabel memakai RLS tanpa policy publik; situs mengaksesnya dari server dengan service role key. Video warga disimpan di bucket privat `kiriman-video` dan diunggah langsung dari browser lewat signed upload URL.

## Aset

`public/assets/` (logo, ikon, tekstur, pola, OG). Generator di `scripts/`. Lihat `public/assets/README.md`.
