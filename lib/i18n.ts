/**
 * Dua bahasa situs. Bahasa Inggris adalah bahasa utama di akar (/),
 * Bahasa Indonesia tinggal di bawah /id dengan jalur yang sama: /catatan ↔ /id/catatan.
 */
export type Bahasa = "en" | "id";

export const BAHASA: Bahasa[] = ["en", "id"];

/** Jalur dalam bahasa tertentu. jalur("id", "/catatan") → "/id/catatan", jalur("id", "/#tim") → "/id#tim". */
export function jalur(bahasa: Bahasa, p: string): string {
  if (bahasa === "en") return p;
  if (p === "/" || p === "") return "/id";
  if (p.startsWith("/#") || p.startsWith("/?")) return "/id" + p.slice(1);
  return "/id" + p;
}

/** Jalur tanpa awalan bahasa: "/id/catatan" → "/catatan". */
export function jalurDasar(p: string): string {
  if (p === "/id") return "/";
  if (p.startsWith("/id/")) return p.slice(3);
  return p;
}

export function bahasaDariJalur(p: string): Bahasa {
  return p === "/id" || p.startsWith("/id/") ? "id" : "en";
}

/** Pasangan bahasa untuk metadata: canonical dan hreflang. */
export function alternatif(bahasa: Bahasa, p: string) {
  return {
    canonical: jalur(bahasa, p),
    languages: { en: jalur("en", p), id: jalur("id", p), "x-default": jalur("en", p) },
  };
}

/** Pilih teks sesuai bahasa: pilih(bahasa, "English", "Indonesia"). */
export function pilih<T>(bahasa: Bahasa, en: T, id: T): T {
  return bahasa === "en" ? en : id;
}

export const LOKAL: Record<Bahasa, string> = { en: "en-GB", id: "id-ID" };
