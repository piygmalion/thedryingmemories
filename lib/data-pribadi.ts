/**
 * Saringan data pribadi untuk uraian laporan warga yang bisa terbit di peta operasi.
 * Tanpa "server-only" agar bisa dites dengan `npm test`. Aturan yang sama ada di
 * aceh-terisolasi/lib/operasi.mjs (validasiLaporanWarga) dan public/lapor/lapor.js; ubah ketiganya bersamaan.
 */

const POLA_TELP = /(\+?62|\b0)8\d{7,11}\b/;
const POLA_NIK = /\b\d{16}\b/;
const POLA_EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;

/**
 * Rapatkan angka yang dipisah spasi, titik, atau strip ("0812 3456-7890" -> "081234567890"),
 * agar nomor telepon dan NIK yang ditulis seperti biasa tetap tertangkap.
 * Tanpa lookbehind agar pola yang sama juga jalan di browser lama.
 */
export const rapatkanAngka = (teks: string) => teks.replace(/(\d)[\s.\-]+(?=\d)/g, "$1");

/** Galat bila teks memuat data pribadi yang tidak boleh terbit. */
export function cekDataPribadi(teks: string): string | null {
  const rapat = rapatkanAngka(teks);
  if (POLA_TELP.test(rapat)) return "Uraian memuat nomor telepon. Hapus dulu; tulis nomor di kolom kontak bila ingin dihubungi.";
  if (POLA_NIK.test(rapat)) return "Uraian memuat angka 16 digit (seperti NIK). Hapus dulu.";
  if (POLA_EMAIL.test(teks)) return "Uraian memuat alamat email. Hapus dulu; tulis di kolom kontak bila ingin dihubungi.";
  return null;
}

const POLA_KOORDINAT = /-?\d{1,3}[.,]\d{3,}\s*°|\d{1,3}°\s*\d{1,2}['′]|-?\d{1,2}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}/;
const POLA_BERKAS = /\b[\w-]+\.(mp4|mov|webm|3gp|m4v|jpe?g|png|heic)\b/i;

/** Galat bila cerita publik memuat catatan kerja tim: koordinat atau nama berkas. */
export function cekCatatanInternal(teks: string): string | null {
  if (POLA_KOORDINAT.test(teks)) return "Cerita memuat koordinat. Pindahkan ke catatan verifikasi.";
  if (POLA_BERKAS.test(teks)) return "Cerita memuat nama berkas. Pindahkan ke catatan verifikasi.";
  return null;
}
