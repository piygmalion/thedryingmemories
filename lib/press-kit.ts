import "server-only";
import { supabaseAdmin, supabaseAktif } from "@/lib/supabase";

/** Bucket publik Supabase Storage tempat semua materi press kit disimpan. */
export const BUCKET_PRESS_KIT = "press-kit";

const URL_SUPABASE = (process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ckbphmhwoqpbtvjbkuow.supabase.co").replace(/\/$/, "");

/** Akar URL publik bucket. Path file stabil: mengunggah ulang dengan nama sama menimpa file lama. */
export const PK_URL = `${URL_SUPABASE}/storage/v1/object/public/${BUCKET_PRESS_KIT}`;

/** URL publik satu file. `unduh` memaksa browser mengunduh (Content-Disposition: attachment). */
export function pkUrl(path: string, unduh?: boolean | string): string {
  const u = `${PK_URL}/${path.split("/").map(encodeURIComponent).join("/")}`;
  if (!unduh) return u;
  return `${u}?download=${typeof unduh === "string" ? encodeURIComponent(unduh) : ""}`;
}

export const PDF = "press-kit-ketika-ingatan-mengering.pdf";
export const ZIP = "press-kit-ketika-ingatan-mengering.zip";

export type Carousel = {
  folder: string;
  judul: string;
  asal: string;
  catatan?: string;
  /** Awalan nama file Story pendamping di instagram/, mis. "story-menggugat-kepastian". */
  story?: string;
  slide: number;
  jumlahStory: number;
};

/**
 * Judul untuk carousel yang sudah dikenal. Folder baru di instagram/carousel-<slug>/
 * tetap tampil otomatis dengan judul dari nama foldernya.
 */
const KENAL: Record<string, Pick<Carousel, "judul" | "asal" | "catatan">> = {
  "carousel-daur-ulang-wacana": { judul: "Daur Ulang Wacana Tentang Bencana", asal: "Pernyataan produser" },
  "carousel-ketidaknormalan": { judul: "Ketidaknormalan Menjadi Keseharian", asal: "Pernyataan sutradara" },
  "carousel-menggugat-kepastian": {
    judul: "Menggugat Kepastian",
    asal: "Esai",
    catatan: "Angka di esai ini adalah kondisi menjelang Idul Fitri 1447 H.",
  },
  "carousel-dua-abizar": {
    judul: "Nama yang Dipanggil Dua Kali",
    asal: "Feature, disadur dari Dialeksis.com",
  },
  "carousel-peta-operasi-warga": {
    judul: "Setahun Kemudian, Hujan Datang Lagi",
    asal: "Peta operasi warga",
    catatan: "Angka di slide 2 adalah kondisi peta operasi 10 Desember 2026, 01.15 WIB.",
  },
};
const URUTAN = Object.keys(KENAL);

/** Judul carousel untuk situs Inggris. Slide-nya sendiri tetap berbahasa Indonesia. */
const KENAL_EN: Record<string, Pick<Carousel, "judul" | "asal" | "catatan">> = {
  "carousel-daur-ulang-wacana": { judul: "Recycling the Discourse on Disaster", asal: "Producers' statement" },
  "carousel-ketidaknormalan": { judul: "When the Abnormal Becomes Everyday", asal: "Director's statement" },
  "carousel-menggugat-kepastian": { judul: "Demanding Certainty", asal: "Essay", catatan: "Figures in this essay reflect conditions on the eve of Eid al-Fitr 1447 H." },
  "carousel-dua-abizar": { judul: "The Name Called Twice", asal: "Feature, adapted from Dialeksis.com" },
  "carousel-peta-operasi-warga": { judul: "A Year Later, the Rain Came Again", asal: "Citizen operations map", catatan: "Figures on slide 2 reflect the operations map on 10 December 2026, 01:15 WIB." },
};

export function carouselInggris(c: Carousel): Carousel {
  return { ...c, ...(KENAL_EN[c.folder] ?? { asal: c.asal === "Tulisan" ? "Writing" : c.asal }) };
}

/** Cadangan bila Storage tidak bisa dibaca (mis. tanpa kunci service role di lokal). */
const CADANGAN: Carousel[] = [
  { folder: "carousel-daur-ulang-wacana", slide: 10, jumlahStory: 0, ...KENAL["carousel-daur-ulang-wacana"] },
  { folder: "carousel-ketidaknormalan", slide: 10, jumlahStory: 0, ...KENAL["carousel-ketidaknormalan"] },
  { folder: "carousel-menggugat-kepastian", slide: 10, story: "story-menggugat-kepastian", jumlahStory: 5, ...KENAL["carousel-menggugat-kepastian"] },
  { folder: "carousel-dua-abizar", slide: 10, story: "story-dua-abizar", jumlahStory: 5, ...KENAL["carousel-dua-abizar"] },
  { folder: "carousel-peta-operasi-warga", slide: 10, jumlahStory: 0, ...KENAL["carousel-peta-operasi-warga"] },
];

const judulDariSlug = (s: string) => {
  const t = s.replace(/^carousel-/, "").replace(/-/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Baca daftar carousel dan Story langsung dari bucket. */
export async function daftarCarousel(): Promise<Carousel[]> {
  if (!supabaseAktif()) return CADANGAN;
  try {
    const st = supabaseAdmin().storage.from(BUCKET_PRESS_KIT);
    const { data: isi, error } = await st.list("instagram", { limit: 1000, sortBy: { column: "name", order: "asc" } });
    if (error || !isi) return CADANGAN;
    const folder = isi.filter((e) => e.id === null && e.name.startsWith("carousel-")).map((e) => e.name);
    const file = isi.filter((e) => e.id !== null).map((e) => e.name);
    const hasil = await Promise.all(
      folder.map(async (f): Promise<Carousel | null> => {
        const { data } = await st.list(`instagram/${f}`, { limit: 100 });
        const slide = (data ?? []).filter((e) => /^\d{2}\.jpg$/.test(e.name)).length;
        if (!slide) return null;
        const story = `story-${f.replace(/^carousel-/, "")}`;
        const jumlahStory = file.filter((n) => new RegExp(`^${story}-\\d{2}\\.jpg$`).test(n)).length;
        return {
          folder: f,
          slide,
          story: jumlahStory ? story : undefined,
          jumlahStory,
          ...(KENAL[f] ?? { judul: judulDariSlug(f), asal: "Tulisan" }),
        };
      }),
    );
    const ada = hasil.filter((c): c is Carousel => c !== null);
    if (!ada.length) return CADANGAN;
    const pos = (f: string) => (URUTAN.includes(f) ? URUTAN.indexOf(f) : URUTAN.length);
    return ada.sort((a, b) => pos(a.folder) - pos(b.folder) || a.folder.localeCompare(b.folder));
  } catch {
    return CADANGAN;
  }
}

/** Info ukuran file PDF dan ZIP untuk label tombol. */
export async function ukuranUtama(): Promise<{ pdf?: number; zip?: number }> {
  if (!supabaseAktif()) return {};
  try {
    const { data } = await supabaseAdmin().storage.from(BUCKET_PRESS_KIT).list("", { limit: 100 });
    const ukur = (n: string) => (data?.find((e) => e.name === n)?.metadata as { size?: number } | undefined)?.size;
    return { pdf: ukur(PDF), zip: ukur(ZIP) };
  } catch {
    return {};
  }
}

export type BerkasPK = { path: string; ukuran: number; diubah: string | null };

/** Semua file di bucket, rekursif. */
export async function semuaBerkas(folder = ""): Promise<BerkasPK[]> {
  const { data } = await supabaseAdmin().storage.from(BUCKET_PRESS_KIT).list(folder, { limit: 1000, sortBy: { column: "name", order: "asc" } });
  const hasil: BerkasPK[] = [];
  for (const e of data ?? []) {
    const path = folder ? `${folder}/${e.name}` : e.name;
    if (e.id === null) hasil.push(...(await semuaBerkas(path)));
    else hasil.push({ path, ukuran: (e.metadata as { size?: number } | null)?.size ?? 0, diubah: e.updated_at ?? e.created_at ?? null });
  }
  return hasil;
}

export const mb = (b?: number) => (b ? `${Math.max(1, Math.round(b / 1048576))} MB` : null);
