import type { MetadataRoute } from "next";
import { daftarCatatan } from "@/lib/catatan";
import { jalur } from "@/lib/i18n";

export const revalidate = 600;

const AKAR = "https://thedryingmemories.id";

/** Setiap halaman tercatat dua kali (Inggris di akar, Indonesia di /id), masing-masing dengan pasangan hreflang-nya. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const daftar = await daftarCatatan();
  const halaman: { p: string; lastModified?: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
    { p: "/", changeFrequency: "weekly", priority: 1 },
    { p: "/press-kit", changeFrequency: "monthly", priority: 0.6 },
    { p: "/arsip", changeFrequency: "weekly", priority: 0.6 },
    { p: "/kirim", changeFrequency: "monthly", priority: 0.6 },
    ...(daftar.length
      ? [
          { p: "/catatan", changeFrequency: "weekly" as const, priority: 0.7 },
          ...daftar.map((t) => ({ p: `/catatan/${t.slug}`, lastModified: t.tanggal, changeFrequency: "monthly" as const, priority: 0.5 })),
        ]
      : []),
  ];
  return halaman.flatMap(({ p, ...sisa }) => {
    const languages = { en: AKAR + jalur("en", p), id: AKAR + jalur("id", p) };
    return [
      { url: languages.en, ...sisa, alternates: { languages } },
      { url: languages.id, ...sisa, alternates: { languages } },
    ];
  });
}
