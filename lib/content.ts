import "server-only";
import situsJson from "@/content/situs.json";
import situsEnJson from "@/content/situs.en.json";
import jadwalJson from "@/content/jadwal.json";
import arsipJson from "@/content/arsip-warga.json";
import { supabaseAktif, supabaseAdmin, BUCKET_VIDEO } from "./supabase";
import type { ArsipWarga, Pemutaran } from "./types";
import { LOKAL, type Bahasa } from "./i18n";
import { timpa } from "./timpa";

/** Teks situs dalam Bahasa Indonesia (sumber utama data: mitra, foto, tautan). */
export const situs = situsJson;
export type Situs = typeof situsJson;

const situsEn: Situs = timpa(situsJson, situsEnJson);

/** Teks situs untuk satu bahasa. Bahasa Inggris = situs.json ditimpa teks dari situs.en.json. */
export function situsUntuk(bahasa: Bahasa): Situs {
  return bahasa === "en" ? situsEn : situsJson;
}

function hariIniWIB(): string {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Pemutaran mendatang, terurut dari yang terdekat. */
export async function ambilJadwal(): Promise<Pemutaran[]> {
  const hariIni = hariIniWIB();
  if (supabaseAktif()) {
    const { data, error } = await supabaseAdmin()
      .from("jadwal")
      .select("id,tanggal,jam,kota,tempat,penyelenggara,tautan,catatan")
      .eq("terbit", true)
      .gte("tanggal", hariIni)
      .order("tanggal", { ascending: true });
    if (!error && data) return data as Pemutaran[];
    console.error("ambilJadwal:", error?.message);
  }
  return (jadwalJson as Pemutaran[])
    .filter((p) => p.tanggal >= hariIni)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

/** Video warga yang sudah disetujui untuk tampil. */
export async function ambilArsipWarga(): Promise<ArsipWarga[]> {
  const dariFile = arsipJson as ArsipWarga[];
  if (!supabaseAktif()) return dariFile;
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("kiriman")
    .select("id,nama,lokasi,cerita,video_path,tampil_nama")
    .eq("status", "disetujui")
    .order("created_at", { ascending: false })
    .limit(48);
  if (error || !data) {
    console.error("ambilArsipWarga:", error?.message);
    return dariFile;
  }
  const hasil: ArsipWarga[] = [];
  for (const k of data) {
    if (!k.video_path) continue;
    const { data: url } = await sb.storage.from(BUCKET_VIDEO).createSignedUrl(k.video_path, 60 * 60 * 24);
    if (url?.signedUrl)
      hasil.push({ id: k.id, nama: k.tampil_nama ? k.nama : "Warga", lokasi: k.lokasi, cerita: k.cerita, video: url.signedUrl });
  }
  return [...hasil, ...dariFile];
}

export function tanggalPanjang(iso: string, bahasa: Bahasa = "id"): string {
  return new Date(iso + "T00:00:00+07:00").toLocaleDateString(LOKAL[bahasa], {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  });
}
