export type Pemutaran = {
  id?: string;
  tanggal: string; // YYYY-MM-DD
  jam?: string | null;
  kota: string;
  tempat: string;
  penyelenggara?: string | null;
  tautan?: string | null;
  catatan?: string | null;
  terbit?: boolean;
};

export type ArsipWarga = {
  id?: string;
  nama: string;
  lokasi?: string | null;
  cerita?: string | null;
  video: string; // URL yang bisa diputar
  poster?: string | null; // gambar sampul
};

export type Kiriman = {
  id: string;
  created_at: string;
  nama: string;
  kontak: string;
  lokasi: string | null;
  tentang: string | null;
  cerita: string | null; // publik
  catatan_verifikasi?: string | null; // internal
  poster_url?: string | null;
  video_path: string | null;
  persetujuan: boolean;
  tampil_nama: boolean;
  durasi_detik: number | null;
  status: "menunggu" | "disetujui" | "ditolak";
  // Tampil di peta operasi aceh-terisolasi (migrasi 0004)
  tampil_di_peta?: boolean;
  peta_kategori?: string | null;
  peta_lng?: number | null;
  peta_lat?: number | null;
  peta_area_id?: string | null;
  peta_waktu_kejadian?: string | null;
  peta_uraian?: string | null;
  peta_status_verifikasi?: "belum_diverifikasi" | "terverifikasi" | "ditolak";
  peta_diverifikasi_oleh?: string | null;
};

export type LaporanKondisi = {
  id: string;
  id_klien: string;
  id_publik: string | null;
  created_at: string;
  kategori: string;
  uraian: string;
  uraian_publik: string | null;
  waktu_kejadian: string;
  lng: number;
  lat: number;
  area_id: string | null;
  kontak: string | null;
  hash_ip: string | null;
  status: "menunggu" | "tampil" | "ditolak";
  ditampilkan_at: string | null;
  status_verifikasi: "belum_diverifikasi" | "terverifikasi" | "ditolak";
  diverifikasi_oleh: string | null;
  catatan_petugas: string | null;
};

export type Kampanye = {
  id: string;
  nama: string;
  tujuan: string | null;
  audiens: string | null;
  pesan_kunci: string | null;
  nada: string | null;
  mulai: string | null;
  selesai: string | null;
  aktif: boolean;
  catatan: string | null;
};

export type RencanaKonten = {
  id: string;
  tanggal: string | null;
  platform: string;
  format: string | null;
  pilar: string | null;
  judul: string;
  ringkasan: string | null;
  status: "ide" | "draf" | "siap" | "terbit";
  kampanye_id: string | null;
};

export type Posting = {
  id: string;
  created_at: string;
  platform: string;
  caption: string;
  saran_visual: string | null;
  gambar_url: string | null;
  jadwal_terbit: string | null;
  status: "draf" | "disetujui" | "terbit" | "gagal";
  sumber: string | null;
  kampanye_id: string | null;
  ig_media_id: string | null;
  galat: string | null;
  disetujui_at: string | null;
};

export type TulisanWarga = {
  id: string;
  created_at: string;
  sumber: "warga" | "tim";
  nama: string;
  kontak: string | null;
  lokasi: string | null;
  judul: string;
  isi: string;
  ringkas: string | null;
  kategori: string;
  sampul_url: string | null;
  sampul_keterangan: string | null;
  persetujuan: boolean;
  tampil_nama: boolean;
  status: "menunggu" | "disetujui" | "terbit" | "ditolak";
  slug: string | null;
  terbit_pada: string | null;
  catatan_kurator: string | null;
};
