# Konten situs

Situs ini adalah arsip hidup. Konten bisa ditambah dengan dua cara:

1. **Panel admin** di `/admin` (butuh Supabase). Jadwal pemutaran, rencana konten, strategi kampanye, moderasi video warga, dan draf posting ada di sana.
2. **File di folder ini** (tanpa Supabase). Ubah file JSON lalu commit:
   - `situs.json`: teks halaman, tim, tautan, mitra, liputan pers.
   - `jadwal.json`: daftar pemutaran, mis.
     `{ "tanggal": "2026-12-20", "jam": "19.30 WIB", "kota": "Banda Aceh", "tempat": "…", "penyelenggara": "…", "tautan": "https://…" }`
   - `arsip-warga.json`: video warga yang sudah dikurasi, mis.
     `{ "nama": "…", "lokasi": "…", "cerita": "…", "video": "https://…", "poster": "/assets/arsip/….jpg" }`

Jika Supabase aktif, jadwal dan arsip warga dibaca dari database; `situs.json` tetap dipakai untuk teks halaman.

## Teaser di beranda

Beranda memutar teaser di jendela oval judul, lalu membesarkannya jadi layar penuh saat digulir (GSAP ScrollTrigger + Lenis).
Isi `teaser.mp4` / `teaser.webm` di `situs.json` dengan file video yang di-host sendiri (misalnya `/video/teaser.mp4` di folder `public/`).
Selama kosong, jendela memakai `teaser.poster` dan tombol putar membuka pratinjau Google Drive (`teaser.driveId`).

## Dua bahasa

Bahasa Inggris adalah bahasa utama situs (`/`), Bahasa Indonesia ada di `/id` dengan jalur yang sama (`/catatan` ↔ `/id/catatan`).

- `situs.en.json` hanya berisi teks Inggris. Data lain (mitra, foto, video, tautan) tetap diambil dari `situs.json`.
  Larik dicocokkan per posisi: bila menambah baris kru atau pernyataan di `situs.json`, tambahkan teks Inggrisnya di posisi yang sama.
- `catatan.en.json` berisi versi Inggris tiap tulisan Catatan, dikunci dengan `slug`. Blok `isi` dicocokkan per posisi.
  Tulisan tanpa terjemahan (termasuk tulisan warga dari panel admin) tampil dalam Bahasa Indonesia di situs Inggris, dengan keterangan.
