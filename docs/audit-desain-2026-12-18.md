# Laporan Audit Desain UX: Ketika Ingatan Mengering

**Tanggal:** 18 Desember 2026
**Metode:** skill `frontend-design-audit` (15 prinsip usability, skala keparahan 0 sampai 4), dipasang di `.claude/skills/frontend-design-audit/`.
**Cakupan:** semua halaman publik dua bahasa: beranda (`/`, `/id`), Catatan (daftar dan artikel), Kirim, Press kit, halaman 404. Panel admin tidak diaudit.
**Sumber yang dibaca:** `app/globals.css`, `components/halaman/{Beranda,Kirim,CatatanDaftar,CatatanArtikel,PressKit}.tsx`, `components/halaman/{catatan,press-kit}.css`, `components/{Header,HeroTeaser,Preloader,Teaser,TimKartu,KirimArsip,KirimVideo,KirimTulisan,Kaki,SalinSurel,TutupPernyataan,Reveal,Galeri}.tsx`, `components/catatan/{Interaksi,Ajakan}.tsx`, `app/global-not-found.tsx`, `app/api/{kiriman,tulisan}/route.ts`. Ditambah tangkapan layar situs live (thedryingmemories.vercel.app) di 1440×900 dan 390×844.
**Jenis antarmuka:** situs promosi film dan kampanye (marketing) dengan formulir kiriman warga dan arsip tulisan.
**Catatan:** PR #31 (aksesibilitas, belum digabung) sudah menangani tautan lewati, tombol jeda gerak, jebakan fokus dialog teaser, dan cincin fokus di latar gelap. Temuan yang sudah ditangani PR itu tidak diulang di sini.

### Cara membaca laporan ini
Tiap temuan diberi nilai 0 sampai 4 (4 = pengunjung tidak bisa menyelesaikan tugasnya, 1 = kosmetik saja) dan merujuk satu prinsip usability. Urutan dari yang paling berdampak.

## Ringkasan

| Keparahan | Jumlah |
|---|---|
| 4, Katastrofe | 0 |
| 3, Mayor | 4 |
| 2, Minor | 11 |
| 1, Kosmetik | 4 |
| **Total** | **19** |

### Perbaikan cepat (dampak besar, mudah dikerjakan)
1. **Judul hero menunggu 5,6 detik walau pembuka sudah dilewati** (3): mulai animasi judul saat pembuka selesai, bukan dengan jeda tetap.
2. **Navigasi bertabrakan dengan foto di kepala Catatan** (3): beri navigasi latar kertas di halaman selain beranda, atau geser foto ke bawah garis navigasi.
3. **Ganti tab Video/Tulisan menghapus isian** (3): simpan isian dua formulir, cukup sembunyikan yang tidak aktif.
4. **Tidak ada tanda halaman aktif di navigasi** (2): satu aturan CSS untuk `.nav a[aria-current="page"]`.

## Temuan

### [3] Arsip warga menampilkan catatan verifikasi internal dan 22 kotak video hitam
- **Prinsip:** Kecocokan dengan dunia nyata (2), Estetika dan minimalis (8), Struktur (12)
- **Lokasi:** `components/halaman/Beranda.tsx:236-249`, `lib/content.ts:64`, gaya `.gallery` di `app/globals.css:508`
- **Masalah:** keterangan tiap video adalah isi kolom `cerita` apa adanya, termasuk koordinat GPS, "Sumber: WhatsApp grup Humansight", "Tanggal/lokasi diperiksa dari metadata…", dan nama berkas asli ("Berkas asli: VID-20261209-WA0016.mp4"). Video dimuat tanpa poster, jadi yang terlihat adalah deretan persegi hitam dengan pemutar kosong. Semua 22 video tampil sekaligus di dalam bagian "Ikut bergerak", sehingga bagian Tonton terdorong jauh ke bawah.
- **Dampak:** pengunjung melihat dinding teks teknis yang terasa seperti log kerja, bukan kesaksian warga. Kotak hitam terbaca sebagai video rusak. Pengunjung yang mencari jadwal pemutaran harus menggulir melewati arsip yang sangat panjang.
- **Perbaikan:** pisahkan kolom `cerita` (satu sampai dua kalimat untuk publik) dari `catatan_verifikasi` (tampil terlipat di `<details>` "Cara kami memeriksa", atau hanya di admin). Tambahkan poster (frame pertama) untuk tiap video. Tampilkan 6 sampai 8 video terbaru di beranda dengan tautan "Lihat semua arsip warga", lalu pindahkan arsip lengkap ke halaman sendiri, misalnya `/arsip`.

### [3] Judul hero tetap menunggu 5,6 detik walaupun pembuka sudah dilewati
- **Prinsip:** Visibilitas status sistem (1), Fleksibilitas dan efisiensi (7)
- **Lokasi:** `app/globals.css:217` (`animation: rise … 5.6s both`), `components/Preloader.tsx:14-16`
- **Masalah:** pembuka bisa dilewati dengan klik atau tombol apa pun, tetapi animasi judul memakai jeda tetap 5,6 detik di CSS. Setelah pembuka hilang, layar kertas kosong tanpa judul selama beberapa detik. Pembuka juga diputar ulang setiap kali beranda dibuka, termasuk saat kembali dari Catatan atau Press kit.
- **Dampak:** pengunjung yang tidak sabar mengira halaman macet. Pengunjung yang berpindah-pindah halaman menunggu 6 detik setiap kali kembali ke beranda.
- **Perbaikan:** saat pembuka selesai atau dilewati, pasang atribut (misalnya `html[data-siap]`) dan jalankan animasi judul dari situ tanpa jeda. Simpan tanda di `sessionStorage` agar pembuka hanya tampil sekali per kunjungan.

### [3] Navigasi menimpa foto kepala di halaman Catatan
- **Prinsip:** Perseptibilitas (14), Aksesibilitas (13)
- **Lokasi:** `app/globals.css:127-131` (`.header` dengan `mix-blend-mode: difference`), kepala `.ct-kepala--foto` di `components/halaman/catatan.css`
- **Masalah:** di 1440 px, daftar navigasi bertumpuk di kanan atas jatuh tepat di atas tepi kanan foto. Mode `difference` membuat "IKUT BERGERAK", "CATATAN", "PRESS KIT", dan "EN / ID" setengah gelap setengah terang, nyaris tak terbaca.
- **Dampak:** halaman pertama yang dibuka pembaca tulisan punya menu yang sulit dibaca, tepat ketika mereka mencari jalan ke bagian lain situs.
- **Perbaikan:** di halaman selain beranda, mulai header dalam gaya `header--latar` (latar kertas, satu baris) atau beri foto kepala `margin-top` yang cukup agar mulai di bawah navigasi. Hal serupa sudah dicatat di `beranda/saran-desain/nav-menabrak-judul.png`.

### [3] Berpindah tab "Kirim video" dan "Kirim tulisan" menghapus semua isian
- **Prinsip:** Toleransi dan pemaafan (15), Kendali pengguna (3)
- **Lokasi:** `components/KirimArsip.tsx:33`
- **Masalah:** formulir yang tidak aktif dilepas dari halaman (`jenis === "video" ? <KirimVideo/> : <KirimTulisan/>`), jadi nama, kontak, lokasi, dan isi tulisan hilang begitu tab diganti. Formulir tulisan juga tidak menyimpan draf, padahal isinya bisa ribuan karakter.
- **Dampak:** warga yang mengetik cerita panjang lalu mengetuk tab lain, atau tidak sengaja menutup tab, kehilangan semuanya. Untuk kesaksian pribadi tentang bencana, ini bisa membuat orang berhenti mengirim.
- **Perbaikan:** render kedua formulir dan sembunyikan yang tidak aktif dengan `hidden`. Simpan isian tulisan ke `localStorage` setiap beberapa detik dan pulihkan saat halaman dibuka lagi. Tambahkan peringatan `beforeunload` bila formulir sudah terisi.

### [2] Halaman aktif tidak ditandai di navigasi
- **Prinsip:** Visibilitas status sistem (1), Perseptibilitas (14)
- **Lokasi:** `components/Header.tsx:97` memberi `aria-current="page"`, tetapi `app/globals.css:141-143` tidak punya gaya untuknya
- **Masalah:** di Catatan, Kirim, dan Press kit, butir navigasi untuk halaman itu tampak sama dengan butir lain. Halaman Kirim juga tidak punya butir navigasi sendiri, jadi `aktif="/kirim"` tidak berpengaruh apa pun.
- **Dampak:** pengunjung tidak bisa melihat sedang berada di mana, terutama karena semua halaman memakai kepala dan kaki yang mirip.
- **Perbaikan:** `.nav a[aria-current="page"], .menu__list a[aria-current="page"] { text-decoration: underline; text-underline-offset: 4px; }`, dan berikan `aria-current` pula di menu ponsel. Untuk Kirim, tandai "Ikut bergerak".

### [2] Tombol "Putar teaser" baru muncul setelah menggulir lebih dari setengah layar
- **Prinsip:** Pengenalan, bukan ingatan (6), Afordans dan penanda (11)
- **Lokasi:** `components/HeroTeaser.tsx:129` dan `:188-193`, `app/globals.css:237`
- **Masalah:** hero setinggi 320svh. Teaser dan tombol putarnya baru muncul di sekitar 55% lintasan gulir, dan layar pertama tidak memberi petunjuk bahwa ada video yang menunggu di bawah.
- **Dampak:** pengunjung yang datang untuk menonton teaser (alasan utama orang membuka situs film) bisa pergi sebelum menemukannya, terutama di desktop di mana judul memenuhi layar.
- **Perbaikan:** tambahkan petunjuk gulir kecil di bawah kredit ("Gulir untuk menonton teaser ↓") yang memudar saat mulai menggulir, atau tampilkan tombol putar kecil sejak awal di samping kredit.

### [2] Kartu tim terlihat bisa diklik padahal tidak
- **Prinsip:** Afordans dan penanda (11), Konsistensi (4)
- **Lokasi:** `components/TimKartu.tsx:39` (`tabIndex={0}` pada `<li>`), `app/globals.css:406`
- **Masalah:** saat disentuh mouse atau difokus, kartu berubah warna penuh menjadi arang dan hijau, sama seperti kotak HUMANSIGHT yang memang tautan. Kartu juga masuk urutan Tab tanpa peran atau aksi.
- **Dampak:** pengunjung mengklik dan tidak terjadi apa-apa. Pengguna keyboard berhenti di empat kartu yang tidak melakukan apa pun.
- **Perbaikan:** pertahankan klip video saat hover, tetapi kurangi perubahan warna (misalnya hanya foto yang berwarna). Hapus `tabIndex` kecuali kartu diberi aksi nyata, misalnya membuka profil singkat.

### [2] Batas ukuran dan durasi video baru dicek setelah menekan Kirim
- **Prinsip:** Pencegahan kesalahan (5)
- **Lokasi:** `components/KirimVideo.tsx:53-57`
- **Masalah:** pengecekan 200 MB dan 3 menit hanya terjadi di `onSubmit`. Nama berkas yang dipilih tampil, tetapi ukuran dan durasinya tidak.
- **Dampak:** warga mengisi seluruh formulir, memilih video 8 menit dari galeri ponsel, baru diberi tahu di akhir.
- **Perbaikan:** jalankan `bacaDurasi` dan cek ukuran di `onChange` input berkas. Tampilkan "VID-0016.mp4, 2:41, 84 MB" atau pesan galat langsung di bawah kotak berkas, dengan `aria-describedby`.

### [2] Unggahan tidak bisa dibatalkan dan hilang tanpa peringatan bila halaman ditutup
- **Prinsip:** Kendali pengguna (3), Visibilitas status sistem (1)
- **Lokasi:** `components/KirimVideo.tsx:81-89`
- **Masalah:** bilah progres sudah ada (bagus), tetapi tidak ada tombol Batal dan tidak ada `beforeunload` selama unggahan berjalan.
- **Dampak:** di koneksi lambat, unggahan 200 MB bisa makan belasan menit. Salah pilih berkas berarti menunggu sampai selesai atau memuat ulang halaman, dan menutup tab tidak sengaja membuang semuanya tanpa peringatan.
- **Perbaikan:** simpan referensi `xhr`, tampilkan tombol "Batalkan" yang memanggil `xhr.abort()`, dan pasang `beforeunload` selama tahap `kirim`.

### [2] Formulir di beranda tidak menjelaskan siapa yang melihat kontak
- **Prinsip:** Bantuan dan dokumentasi (10)
- **Lokasi:** `components/halaman/Beranda.tsx:233-235` dibandingkan `components/halaman/Kirim.tsx:47`
- **Masalah:** halaman Kirim menjelaskan "Kiriman dan kontakmu hanya dilihat tim kurator" dan tiga langkah peninjauan. Formulir yang sama di beranda meminta nomor WhatsApp tanpa penjelasan itu.
- **Dampak:** warga ragu memberi nomor WhatsApp ke formulir yang tidak menjelaskan kegunaannya, apalagi untuk kesaksian yang sensitif.
- **Perbaikan:** tambahkan satu baris di bawah kolom kontak ("Hanya dilihat tim kurator, untuk bertanya sebelum tayang") dan tautan kecil "Cara kami meninjau" ke `/kirim#cara`.

### [2] Pesan galat server muncul dalam bahasa Indonesia di situs Inggris
- **Prinsip:** Kecocokan dengan dunia nyata (2), Pemulihan dari kesalahan (9)
- **Lokasi:** `app/api/kiriman/route.ts:19,24`, `app/api/tulisan/route.ts:13,18`
- **Masalah:** "Unggahan belum aktif.", "Pengiriman tulisan belum aktif.", dan "Data tidak valid." tidak lewat fungsi `L(...)`. Pesan "Data tidak valid." juga tidak memberi tahu apa yang harus dilakukan.
- **Dampak:** pengunjung Inggris mendapat pesan yang tidak bisa dibaca tepat saat sesuatu gagal.
- **Perbaikan:** lewatkan pesan-pesan itu lewat `L(...)` dan ganti "Data tidak valid." dengan ajakan yang bisa dilakukan, misalnya "Formulir tidak terbaca. Muat ulang halaman lalu coba lagi, atau kirim lewat email."

### [2] Video arsip warga tidak punya nama aksesibel
- **Prinsip:** Aksesibilitas (13)
- **Lokasi:** `components/halaman/Beranda.tsx:242`
- **Masalah:** tiap `<video controls>` hanya berlabel "video". Pembaca layar mengumumkan 22 pemutar tanpa nama.
- **Perbaikan:** beri `aria-label` berisi nama dan lokasi pengirim ("Video dari Mahlizar Safdi, Arul Pertik"), atau bungkus tiap video dalam `<figure>` dengan `<figcaption>`.

### [2] Tautan "Salin tautan" di artikel gagal tanpa kabar
- **Prinsip:** Pemulihan dari kesalahan (9), Visibilitas status sistem (1)
- **Lokasi:** `components/catatan/Interaksi.tsx:43`
- **Masalah:** bila papan klip tidak tersedia (sebagian peramban dalam aplikasi, seperti Instagram), `catch` dikosongkan. Tombol tidak berubah apa pun.
- **Dampak:** pembaca mengira tautan sudah tersalin lalu menempelkan sesuatu yang lain di WhatsApp.
- **Perbaikan:** di `catch`, gunakan `navigator.share` bila ada, atau tampilkan URL dalam kolom teks yang terpilih otomatis dengan pesan "Salin manual".

### [2] Teks pengantar hero 11 px di tablet
- **Prinsip:** Estetika dan minimalis (8), Aksesibilitas (13)
- **Lokasi:** `app/globals.css:261`
- **Masalah:** di lebar 701 sampai 1024 px, "Sebuah inisiatif HUMANSIGHT. Film dokumenter, 45 menit, Aceh." turun ke 11 px miring. Ini satu-satunya tempat yang menyebut durasi, jenis film, dan inisiator di layar pertama.
- **Perbaikan:** naikkan ke `var(--t-kecil)` (15 px) dan biarkan membungkus dua baris.

### [2] Kontak dan lokasi tanpa jenis masukan yang tepat
- **Prinsip:** Pencegahan kesalahan (5)
- **Lokasi:** `components/KirimVideo.tsx:105`, `components/KirimTulisan.tsx:75`
- **Masalah:** kolom "Email atau nomor WhatsApp" tanpa `autoComplete` atau `inputMode`. Kolom lokasi tanpa contoh.
- **Perbaikan:** satu kolom tidak bisa sekaligus bertipe email dan telepon, jadi beri placeholder contoh ("nama@email.com atau 0812…"). Untuk lokasi, beri contoh "mis. Gampong Arul Pertik, Kec. Rusip Antara, Aceh Tengah".

### [1] Nama anggota tim diumumkan dua kali
- **Prinsip:** Aksesibilitas (13)
- **Lokasi:** `components/TimKartu.tsx:47` dan `:52`
- **Masalah:** `alt` foto berisi nama, lalu paragraf `sr-only` mengulang nama yang sama.
- **Perbaikan:** kosongkan `alt` foto karena nama sudah ada di teks, atau ubah menjadi "Potret …" dan hapus paragraf `sr-only`.

### [1] Ukuran huruf kecil di luar skala token
- **Prinsip:** Konsistensi dan standar (4)
- **Lokasi:** `app/globals.css:185, 261, 362`, `components/halaman/press-kit.css:63`, `components/halaman/catatan.css:17, 35, 54, 71, 93`
- **Masalah:** skala `--t-kecil` (15 px) sudah ada, tetapi masih ada 11, 12, 13, dan 14 px yang ditulis langsung.
- **Perbaikan:** tambahkan satu token `--t-mikro: 13px` untuk angka dan tanggal mono, lalu ganti semua nilai di bawah 15 px dengan token itu atau `--t-kecil`.

### [1] Komponen Galeri tidak dipakai lagi
- **Prinsip:** Estetika dan minimalis (8), pemeliharaan
- **Lokasi:** `components/Galeri.tsx`, `app/globals.css:336-351`
- **Masalah:** galeri foto sudah diganti pernyataan tim, tetapi komponen dan 16 baris CSS-nya masih ada, dengan label yang hanya berbahasa Indonesia.
- **Perbaikan:** hapus, atau pakai lagi untuk arsip foto lapangan dengan label dua bahasa.

### [1] Penghitung hari di Catatan memakan satu layar penuh
- **Prinsip:** Estetika dan minimalis (8). Ini bisa diperdebatkan.
- **Lokasi:** `components/catatan/Goresan.tsx`
- **Masalah:** 387 goresan (dan terus bertambah) mendorong daftar tulisan ke bawah lipatan pertama di desktop. Secara artistik kuat, tetapi tahun depan tingginya dua kali lipat.
- **Perbaikan:** batasi tinggi dan biarkan goresan memudar ke bawah, atau kelompokkan per bulan. Pertahankan angka "Hari ini hari ke-387" sebagai jangkar.

## Kekuatan

- **Identitas visual yang kuat dan konsisten** (Prinsip 4, 8): satu palet tanah (kertas, tinta, arang, hijau pucat), Anton hanya untuk judul film, Spectral untuk sisanya, garis titik yang berulang dari Tim ke Pendukung. Situs ini terasa seperti satu karya, bukan kumpulan template.
- **Token jarak dan huruf** (Prinsip 4): `--s-1` sampai `--s-9`, `--sec`, dan `--t-*` dipakai di sebagian besar bagian, dengan komentar yang menjelaskan alasannya.
- **Status kosong yang mengarahkan** (Prinsip 6, 10): "Tonton bersama." tanpa jadwal tetap mengajak mengadakan pemutaran lewat email. Catatan tanpa tulisan menawarkan kirim video. Halaman 404 dua bahasa dengan dua tombol pulang.
- **Formulir dengan umpan balik yang jelas** (Prinsip 1, 9): bilah progres unggahan dengan persentase, tombol yang nonaktif dan berganti teks "Mengirim…", pesan galat dengan `role="alert"`, penghitung karakter yang diumumkan, dan isian tidak dihapus saat galat.
- **Menghormati preferensi gerak** (Prinsip 7, 14): pembuka, animasi judul, marquee, video kartu tim, dan gulir halus semuanya mati di `prefers-reduced-motion`, dan hero punya versi diam dengan pemutar biasa.
- **Pernyataan panjang yang bisa ditutup** (Prinsip 3): "Baca pernyataan lengkap" membuka teks di tempat, dan "Tutup pernyataan" di ujungnya membawa pembaca kembali ke kutipan.
- **Bahasa yang manusiawi** (Prinsip 2): label seperti "Ceritakan singkat", "Apa yang belum pulih sejak banjir?", dan "Belum ada video dipilih" ditulis seperti percakapan, bukan istilah sistem. Pemilih berkas diterjemahkan sendiri agar tidak muncul "Choose File".
- **Pilihan bahasa yang jelas** (Prinsip 1, 14): EN / ID dengan garis bawah untuk bahasa aktif, membawa ke halaman yang sama, dan kaki halaman punya tautan "Read in English".

## Cakupan prinsip

| # | Prinsip | Hasil |
|---|---|---|
| 1 | Visibilitas status sistem | Temuan (navigasi aktif, judul hero tertunda) dan kekuatan (progres unggahan) |
| 2 | Kecocokan dengan dunia nyata | Temuan (teks verifikasi di arsip, galat server) dan kekuatan (bahasa formulir) |
| 3 | Kendali dan kebebasan | Temuan (unggahan tanpa batal) dan kekuatan (tutup pernyataan) |
| 4 | Konsistensi | Temuan kecil (ukuran huruf di luar token), kekuatan (identitas) |
| 5 | Pencegahan kesalahan | Temuan (cek berkas terlambat, jenis masukan) |
| 6 | Pengenalan, bukan ingatan | Temuan (teaser tersembunyi), kekuatan (status kosong) |
| 7 | Fleksibilitas | Temuan (pembuka diputar ulang), kekuatan (reduced motion) |
| 8 | Estetika dan minimalis | Temuan (arsip warga, goresan, kode mati) |
| 9 | Pemulihan kesalahan | Temuan (salin tautan, galat server) |
| 10 | Bantuan | Temuan (privasi kontak di beranda), kekuatan (halaman Kirim) |
| 11 | Afordans | Temuan (kartu tim) |
| 12 | Struktur | Temuan (arsip di dalam bagian formulir) |
| 13 | Aksesibilitas | Temuan (nama video, nama ganda, 11 px). Sisanya ditangani PR #31 |
| 14 | Perseptibilitas | Temuan (navigasi di atas foto) |
| 15 | Toleransi | Temuan (ganti tab menghapus isian, tanpa draf) |

## Yang tidak bisa dinilai dari sini
- Pratinjau PDF di Press kit tidak tampil di peramban tanpa kepala yang dipakai untuk tangkapan layar, jadi tampilannya di peramban sungguhan belum diperiksa.
- Pengalaman pembaca layar sungguhan dan peramban dalam aplikasi (Instagram, WhatsApp) belum diuji di perangkat.
