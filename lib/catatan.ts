import "server-only";
import { cache } from "react";
import data from "@/content/catatan.json";
import { supabaseAdmin, supabaseAktif } from "./supabase";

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
  /** Tulisan warga boleh tanpa foto sampul. */
  sampul?: { src: string; kecil?: string; alt: string; keterangan?: string; garisAir?: string };
  /** Tulisan kiriman warga, dari panel admin. */
  warga?: boolean;
  isi: Blok[];
  sumber: string[];
};

export const KATEGORI: string[] = data.kategori;

/** Draf hanya tampil di pratinjau dan di komputer pengembang, tidak di situs utama. */
const tampilkanDraf = process.env.VERCEL_ENV !== "production";

type BarisTulisan = {
  slug: string; judul: string; isi: string; ringkas: string | null; kategori: string; nama: string; lokasi: string | null;
  sumber: "warga" | "tim"; tampil_nama: boolean; sampul_url: string | null; sampul_keterangan: string | null;
  terbit_pada: string | null; created_at: string;
};

/** Teks polos dari panel admin jadi blok: baris kosong memisah paragraf, baris "## " jadi subjudul, "> " jadi kutipan. */
export function teksKeBlok(teks: string): Blok[] {
  return teks
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p): Blok =>
      p.startsWith("## ") ? { t: "h", teks: p.slice(3).trim() } : p.startsWith("> ") ? { t: "kutip", teks: p.replace(/^>\s?/gm, "").trim() } : { t: "p", teks: p.replace(/\n/g, " ") },
    );
}

function dariBaris(b: BarisTulisan): Tulisan {
  const isi = teksKeBlok(b.isi);
  const pertama = isi.find((x) => x.t === "p");
  const potong = pertama && "teks" in pertama ? (pertama.teks.length > 180 ? pertama.teks.slice(0, 177).replace(/\s+\S*$/, "") + "…" : pertama.teks) : "";
  const nama = b.sumber === "tim" || b.tampil_nama ? b.nama : "Warga";
  return {
    slug: b.slug,
    judul: b.judul,
    kategori: b.kategori,
    tanggal: b.terbit_pada ?? b.created_at.slice(0, 10),
    penulis: b.lokasi && b.sumber === "warga" ? `${nama}, ${b.lokasi}` : nama,
    ringkas: b.ringkas || potong,
    sampul: b.sampul_url ? { src: b.sampul_url, alt: b.sampul_keterangan ?? "", keterangan: b.sampul_keterangan ?? undefined } : undefined,
    isi,
    sumber: [],
    warga: b.sumber === "warga",
  };
}

/** Tulisan dari file (tim) ditambah tulisan yang diterbitkan lewat panel admin. */
const muat = cache(async (): Promise<Tulisan[]> => {
  const dariFile = (data.tulisan as Tulisan[]).filter((t) => tampilkanDraf || !t.draf);
  let dariDb: Tulisan[] = [];
  if (supabaseAktif()) {
    const { data: baris, error } = await supabaseAdmin()
      .from("tulisan")
      .select("slug,judul,isi,ringkas,kategori,nama,lokasi,sumber,tampil_nama,sampul_url,sampul_keterangan,terbit_pada,created_at")
      .eq("status", "terbit")
      .not("slug", "is", null);
    if (error) console.error("tulisan:", error.message);
    dariDb = ((baris ?? []) as BarisTulisan[]).map(dariBaris);
  }
  const slugFile = new Set(dariFile.map((t) => t.slug));
  return [...dariFile, ...dariDb.filter((t) => !slugFile.has(t.slug))].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
});

export async function daftarCatatan(): Promise<Tulisan[]> {
  return muat();
}

export async function adaCatatan(): Promise<boolean> {
  return (await muat()).length > 0;
}

export async function cariCatatan(slug: string): Promise<Tulisan | undefined> {
  return (await muat()).find((t) => t.slug === slug);
}

/** Kategori yang punya isi saja: kategori kosong tidak ditampilkan. */
export async function kategoriBerisi(): Promise<string[]> {
  const semua = await muat();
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
