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
| Laporan kondisi (peta) | Saring laporan dari `/lapor` sebelum tampil di peta operasi daerah terisolasi Aceh. |
| Video warga | Kurasi kiriman video dari formulir "Ikut bergerak". Hanya yang disetujui tampil. Video yang disetujui bisa diberi titik dan ditampilkan di peta operasi. |

### Alur posting

1. Agen membuat draf (status `draf`).
2. Admin mengedit caption, mengisi URL gambar, lalu **Setujui** (status `disetujui`). Mengubah isi setelah disetujui mengembalikannya ke `draf`.
3. Terbit ke Instagram lewat tombol **Terbitkan sekarang**, atau otomatis oleh Vercel Cron (`/api/cron/terbit`, setiap hari 08.00 WIB) untuk posting yang disetujui dan jadwal terbitnya sudah lewat.

Instagram butuh akun Bisnis/Kreator yang terhubung ke Halaman Facebook, plus `IG_USER_ID` dan `IG_ACCESS_TOKEN` (token jangka panjang dengan izin `instagram_content_publish`).

## Laporan kondisi warga (`/lapor`)

Dari warga untuk warga: warga di Aceh Tengah, Bener Meriah, Gayo Lues, dan Aceh Tenggara mengirim kondisi daerahnya, tim menyaring di `/admin/laporan`, lalu laporan tampil di [peta operasi](https://piygmalion.github.io/aceh-terisolasi/) (repo `piygmalion/aceh-terisolasi`).

- `/lapor` adalah HTML statis di `public/lapor/` (sekitar 6 KB gzip, tanpa React) agar ringan di ponsel murah. Laporan disimpan dulu di ponsel (IndexedDB) dan terkirim sendiri saat sinyal kembali.
- `POST /api/laporan` menyimpan laporan berstatus `menunggu`. Uraian dengan nomor HP, NIK, atau email ditolak; koordinat dibulatkan ke 3 desimal; maks 5 laporan per jaringan per jam.
- `GET /api/laporan/publik` mengekspor yang sudah ditampilkan, hanya kolom publik. Workflow "Laporan warga" di aceh-terisolasi menariknya tiap 15 menit.
- Butuh migrasi `supabase/migrations/0004_laporan_warga.sql`. `GITHUB_DISPATCH_TOKEN` opsional untuk mempercepat.
- Rancangan lengkap: `docs/rancangan-unggah-laporan-warga.md` di repo aceh-terisolasi.

## Supabase

Jalankan berkas di `supabase/migrations/` secara berurutan (0001 sampai 0005) di proyek Supabase (SQL editor atau `supabase db push`):

| Berkas | Fungsi |
|---|---|
| `0001_cms.sql` | Tabel `jadwal`, `kampanye`, `rencana_konten`, `kiriman` (video warga), dan `posting`, serta bucket privat `kiriman-video`. |
| `0002_tulisan_warga.sql` | Tabel `tulisan` untuk tulisan kiriman warga dan tim di laman Catatan. |
| `0003_press_kit.sql` | Bucket publik `press-kit` untuk materi press kit (maks 50 MB per berkas). |
| `0004_laporan_warga.sql` | Tabel `laporan_kondisi` untuk laporan dari `/lapor`, plus kolom `tampil_di_peta` dan `peta_*` di `kiriman` agar video warga bisa tampil di peta operasi. |
| `0005_verifikasi_video_peta.sql` | Kolom `peta_status_verifikasi` dan `peta_diverifikasi_oleh` di `kiriman` untuk verifikasi video warga di peta. |

Semua tabel memakai RLS tanpa policy publik; situs mengaksesnya dari server dengan service role key. Video warga disimpan di bucket privat `kiriman-video` (maks 200 MB per berkas) dan diunggah langsung dari browser lewat signed upload URL. Bucket `press-kit` bersifat publik: siapa pun bisa mengunduh isinya lewat URL publik, tetapi unggahan hanya lewat server.

## Aset

`public/assets/` (logo, ikon, tekstur, pola, OG). Generator di `scripts/`. Lihat `public/assets/README.md`.
