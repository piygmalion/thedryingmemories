# Konten situs

Situs ini adalah arsip hidup. Konten bisa ditambah dengan dua cara:

1. **Panel admin** di `/admin` (butuh Supabase). Jadwal pemutaran, rencana konten, strategi kampanye, moderasi video warga, dan draf posting ada di sana.
2. **File di folder ini** (tanpa Supabase). Ubah file JSON lalu commit:
   - `situs.json`: teks halaman, tim, tautan, mitra, liputan pers.
   - `jadwal.json`: daftar pemutaran, mis.
     `{ "tanggal": "2026-12-20", "jam": "19.30 WIB", "kota": "Banda Aceh", "tempat": "…", "penyelenggara": "…", "tautan": "https://…" }`
   - `arsip-warga.json`: video warga yang sudah dikurasi, mis.
     `{ "nama": "…", "lokasi": "…", "cerita": "…", "video": "https://…" }`

Jika Supabase aktif, jadwal dan arsip warga dibaca dari database; `situs.json` tetap dipakai untuk teks halaman.
