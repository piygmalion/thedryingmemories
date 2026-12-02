import data from "@/content/catatan.json";

export type Blok =
  | { t: "p"; teks: string }
  | { t: "h"; teks: string }
  | { t: "kutip"; teks: string; sumber?: string }
  | { t: "foto"; src: string; alt: string; keterangan?: string; lebar?: number; tinggi?: number }
  | { t: "video"; src: string; poster?: string; keterangan?: string };

export type Tulisan = {
  slug: string;
  draf?: boolean;
  sorotan?: boolean;
  judul: string;
  kategori: string;
  tanggal: string;
  penulis: string;
  ringkas: string;
  sampul: { src: string; kecil?: string; alt: string; keterangan?: string; garisAir?: string };
  isi: Blok[];
  sumber: string[];
};

export const KATEGORI: string[] = data.kategori;

/** Draf hanya tampil di pratinjau dan di komputer pengembang, tidak di situs utama. */
const tampilkanDraf = process.env.VERCEL_ENV !== "production";

const semua = (data.tulisan as Tulisan[])
  .filter((t) => tampilkanDraf || !t.draf)
  .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

export function daftarCatatan(): Tulisan[] {
  return semua;
}

export function adaCatatan(): boolean {
  return semua.length > 0;
}

export function cariCatatan(slug: string): Tulisan | undefined {
  return semua.find((t) => t.slug === slug);
}

/** Kategori yang punya isi saja: kategori kosong tidak ditampilkan. */
export function kategoriBerisi(): string[] {
  return KATEGORI.filter((k) => semua.some((t) => t.kategori === k));
}

export function slugKategori(k: string): string {
  return k.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function idBagian(teks: string): string {
  return slugKategori(teks);
}

/** 26.11.2026, sama seperti tanggal di beranda. */
export function tanggalTitik(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function namaBulan(iso: string): string {
  const [y, m] = iso.split("-");
  return `${BULAN[Number(m) - 1]} ${y}`;
}

/** Perkiraan waktu baca, 200 kata per menit. */
export function waktuBaca(t: Tulisan): number {
  const kata = t.isi
    .map((b) => ("teks" in b ? b.teks : ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(kata / 200));
}

export function kelompokBulan(daftar: Tulisan[]): { bulan: string; isi: Tulisan[] }[] {
  const peta = new Map<string, Tulisan[]>();
  for (const t of daftar) {
    const k = namaBulan(t.tanggal);
    peta.set(k, [...(peta.get(k) ?? []), t]);
  }
  return [...peta].map(([bulan, isi]) => ({ bulan, isi }));
}
