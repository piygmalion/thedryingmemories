import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin, supabaseAktif } from "./supabase";

/**
 * Laporan kondisi warga untuk peta operasi daerah terisolasi Aceh (repo piygmalion/aceh-terisolasi).
 * Aturan di sini harus sejalan dengan validasiLaporanWarga() di aceh-terisolasi/lib/operasi.mjs
 * dan docs/skema-laporan-warga.md di repo itu. CI di sana menolak laporan yang tidak cocok.
 */

export const KATEGORI_LAPORAN = {
  akses: "Akses jalan atau jembatan",
  banjir_longsor: "Banjir atau longsor",
  kebutuhan: "Kebutuhan warga",
  bangunan: "Kerusakan bangunan",
  kesehatan: "Kesehatan",
  lainnya: "Lainnya",
} as const;
export type KategoriLaporan = keyof typeof KATEGORI_LAPORAN;
export const adalahKategori = (v: unknown): v is KategoriLaporan => typeof v === "string" && v in KATEGORI_LAPORAN;

export const BATAS_URAIAN = { min: 5, maks: 1000 };
export const BATAS_LAJU = { perJam: 5, perHari: 30 };

/** Alamat data peta operasi (GitHub Pages). */
export const PETA_URL = process.env.PETA_OPERASI_URL || "https://piygmalion.github.io/aceh-terisolasi";

const POLA_TELP = /(\+?62|\b0)8\d{7,11}\b/;
const POLA_NIK = /\b\d{16}\b/;
const POLA_EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;

/** Galat bila teks memuat data pribadi yang tidak boleh terbit. */
export function cekDataPribadi(teks: string): string | null {
  if (POLA_TELP.test(teks)) return "Uraian memuat nomor telepon. Hapus dulu; tulis nomor di kolom kontak bila ingin dihubungi.";
  if (POLA_NIK.test(teks)) return "Uraian memuat angka 16 digit (seperti NIK). Hapus dulu.";
  if (POLA_EMAIL.test(teks)) return "Uraian memuat alamat email. Hapus dulu; tulis di kolom kontak bila ingin dihubungi.";
  return null;
}

/** Bulatkan koordinat ke 3 desimal (±110 m) agar titik tidak menunjuk rumah. */
export const bulat3 = (n: number) => Math.round(n * 1000) / 1000;

export const dalamAceh = (lng: number, lat: number) => lng >= 94 && lng <= 99 && lat >= 1.5 && lat <= 6.5;

export type DataLaporan = {
  id_klien: string;
  kategori: KategoriLaporan;
  uraian: string;
  waktu_kejadian: string;
  lng: number;
  lat: number;
  area_id: string | null;
  kontak: string | null;
  persetujuan: true;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID_AREA = /^[a-z0-9-]+(\/[a-z0-9-]+){1,2}$/;

function teks(v: unknown, maks: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, maks);
  return t || null;
}

/** Periksa isian formulir /lapor. */
export function periksaMasukan(b: Record<string, unknown>): { galat: string } | { data: DataLaporan } {
  if (typeof b.id_klien !== "string" || !UUID.test(b.id_klien)) return { galat: "Data tidak valid." };
  if (!adalahKategori(b.kategori)) return { galat: "Pilih jenis kondisi." };
  const uraian = typeof b.uraian === "string" ? b.uraian.trim() : "";
  if (uraian.length < BATAS_URAIAN.min) return { galat: "Ceritakan kondisinya, minimal satu kalimat pendek." };
  if (uraian.length > BATAS_URAIAN.maks) return { galat: `Uraian maksimal ${BATAS_URAIAN.maks} huruf.` };
  const pribadi = cekDataPribadi(uraian);
  if (pribadi) return { galat: pribadi };
  const waktu = typeof b.waktu_kejadian === "string" ? Date.parse(b.waktu_kejadian) : NaN;
  if (!Number.isFinite(waktu)) return { galat: "Isi kapan kondisi itu terlihat." };
  if (waktu > Date.now() + 10 * 60_000) return { galat: "Waktu kejadian tidak boleh di masa depan." };
  if (waktu < Date.parse("2026-11-01T00:00:00+07:00")) return { galat: "Laporan ini untuk kondisi terkini (sejak November 2026)." };
  const lng = Number(b.lng), lat = Number(b.lat);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return { galat: "Pilih desa atau pakai lokasi Anda." };
  if (!dalamAceh(lng, lat)) return { galat: "Lokasi berada di luar Aceh." };
  const area_id = typeof b.area_id === "string" && ID_AREA.test(b.area_id) ? b.area_id : null;
  if (b.persetujuan !== true) return { galat: "Centang persetujuan dulu." };
  return {
    data: {
      id_klien: b.id_klien,
      kategori: b.kategori,
      uraian,
      waktu_kejadian: new Date(waktu).toISOString(),
      lng: bulat3(lng),
      lat: bulat3(lat),
      area_id,
      kontak: teks(b.kontak, 160),
      persetujuan: true,
    },
  };
}

/** Hash IP bergaram: cukup untuk batas laju, tidak bisa dibalik ke IP. */
export function hashIp(req: Request): string | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip");
  if (!ip) return null;
  const garam = process.env.LAPOR_GARAM || process.env.ADMIN_SESSION_SECRET || "tdm-lapor";
  return createHash("sha256").update(`${garam}:${ip}`).digest("base64url").slice(0, 32);
}

// ---------------------------------------------------------------------------
// Daftar daerah dari peta operasi (untuk formulir admin dan titik bawaan).

export type Daerah = { id: string; nama: string; kecamatan: string; kabupaten: string; jenis: string; lng: number; lat: number };

export async function daftarDaerah(): Promise<Daerah[]> {
  try {
    const res = await fetch(`${PETA_URL}/data/daerah-terisolasi.geojson`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const fc = (await res.json()) as { features?: { geometry?: { coordinates?: number[] }; properties?: Record<string, string> }[] };
    return (fc.features ?? [])
      .filter((f) => f.properties?.id && Array.isArray(f.geometry?.coordinates))
      .map((f) => ({
        id: f.properties!.id,
        nama: f.properties!.nama ?? f.properties!.id,
        kecamatan: f.properties!.kecamatan ?? "",
        kabupaten: f.properties!.kabupaten ?? "",
        jenis: f.properties!.jenis ?? "",
        lng: f.geometry!.coordinates![0],
        lat: f.geometry!.coordinates![1],
      }))
      .sort((a, b) => a.kabupaten.localeCompare(b.kabupaten) || a.nama.localeCompare(b.nama));
  } catch (e) {
    console.error("daftarDaerah:", (e as Error).message);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Ekspor publik: hanya kolom skema aceh-terisolasi (daftar putih).

type Fitur = {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: Record<string, unknown>;
};

const SITUS = "https://thedryingmemories.id";

export async function eksporPublik(): Promise<{ type: "FeatureCollection"; metadata: Record<string, unknown>; features: Fitur[] }> {
  const features: Fitur[] = [];
  if (supabaseAktif()) {
    const sb = supabaseAdmin();
    const { data: lap, error: e1 } = await sb
      .from("laporan_kondisi")
      .select("id_publik,kategori,uraian,uraian_publik,waktu_kejadian,created_at,lng,lat,area_id,status_verifikasi,diverifikasi_oleh")
      .eq("status", "tampil")
      .not("id_publik", "is", null)
      .order("waktu_kejadian", { ascending: false })
      .limit(2000);
    if (e1) throw new Error(e1.message);
    for (const l of lap ?? []) {
      const uraian = (l.uraian_publik || l.uraian || "").trim();
      if (cekDataPribadi(uraian)) continue; // jangan pernah terbitkan; tim harus menyunting dulu
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [bulat3(l.lng), bulat3(l.lat)] },
        properties: {
          id: l.id_publik,
          kategori: l.kategori,
          uraian,
          waktu_kejadian: l.waktu_kejadian,
          waktu_lapor: l.created_at,
          status_verifikasi: l.status_verifikasi,
          sumber: { nama: "The Drying Memories", url: `${SITUS}/lapor` },
          ...(l.area_id ? { area_id: l.area_id } : {}),
          ...(l.diverifikasi_oleh ? { diverifikasi_oleh: l.diverifikasi_oleh } : {}),
        },
      });
    }

    const { data: vid, error: e2 } = await sb
      .from("kiriman")
      .select("id,created_at,cerita,peta_uraian,peta_kategori,peta_lng,peta_lat,peta_area_id,peta_waktu_kejadian,peta_status_verifikasi,peta_diverifikasi_oleh,video_path,durasi_detik")
      .eq("status", "disetujui")
      .eq("tampil_di_peta", true)
      .not("peta_lng", "is", null)
      .not("peta_lat", "is", null)
      .not("peta_kategori", "is", null)
      .order("created_at", { ascending: false })
      .limit(500);
    if (e2) throw new Error(e2.message);
    for (const k of vid ?? []) {
      const uraian = (k.peta_uraian || k.cerita || "Video kondisi dari warga.").trim().slice(0, BATAS_URAIAN.maks);
      if (cekDataPribadi(uraian)) continue;
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [bulat3(k.peta_lng), bulat3(k.peta_lat)] },
        properties: {
          id: `tdm-video-${String(k.id).slice(0, 8)}`,
          kategori: k.peta_kategori,
          uraian,
          waktu_kejadian: k.peta_waktu_kejadian || k.created_at,
          waktu_lapor: k.created_at,
          status_verifikasi: k.peta_status_verifikasi || "belum_diverifikasi",
          ...(k.peta_diverifikasi_oleh ? { diverifikasi_oleh: k.peta_diverifikasi_oleh } : {}),
          sumber: { nama: "The Drying Memories (video warga)", url: `${SITUS}/id#bergerak` },
          ...(k.peta_area_id ? { area_id: k.peta_area_id } : {}),
          ...(k.video_path ? { video: [`${SITUS}/api/kiriman/${k.id}/video`] } : {}),
          // Durasi (detik) ditampilkan di tombol "Putar video" di peta operasi.
          ...(k.video_path && Number(k.durasi_detik) > 0 ? { video_durasi: [Math.round(Number(k.durasi_detik))] } : {}),
        },
      });
    }
  }
  return {
    type: "FeatureCollection",
    metadata: {
      judul: "Laporan kondisi dari warga",
      sumber: "The Drying Memories",
      catatan: "Hanya laporan yang sudah disaring tim. Belum diverifikasi berarti belum dipastikan sumber kedua.",
      diekspor: new Date().toISOString(),
    },
    features,
  };
}

/** Bangunkan workflow "Laporan warga" di aceh-terisolasi. Tanpa token, jadwal 15 menit tetap jalan. */
export async function bangunkanPeta(): Promise<boolean> {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) return false;
  const repo = process.env.PETA_REPO || "piygmalion/aceh-terisolasi";
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: JSON.stringify({ event_type: "laporan-warga" }),
    });
    if (!res.ok) console.error("bangunkanPeta:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("bangunkanPeta:", (e as Error).message);
    return false;
  }
}

/** id publik berikutnya: tdm-YYYY-MM-DD-NNNN (tanggal WIB). */
export async function idPublikBaru(): Promise<string> {
  const tgl = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const awalan = `tdm-${tgl}-`;
  const { data } = await supabaseAdmin()
    .from("laporan_kondisi")
    .select("id_publik")
    .like("id_publik", `${awalan}%`)
    .order("id_publik", { ascending: false })
    .limit(1);
  const terakhir = Number(data?.[0]?.id_publik?.slice(awalan.length) ?? 0);
  return `${awalan}${String(terakhir + 1).padStart(4, "0")}`;
}
