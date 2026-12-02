import type { MetadataRoute } from "next";
import { daftarCatatan } from "@/lib/catatan";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const daftar = await daftarCatatan();
  const catatan: MetadataRoute.Sitemap = daftar.length
    ? [
        { url: "https://thedryingmemories.id/catatan", changeFrequency: "weekly", priority: 0.7 },
        ...daftar.map((t) => ({ url: `https://thedryingmemories.id/catatan/${t.slug}`, lastModified: t.tanggal, changeFrequency: "monthly" as const, priority: 0.5 })),
      ]
    : [];
  return [
    { url: "https://thedryingmemories.id/", changeFrequency: "weekly", priority: 1 },
    { url: "https://thedryingmemories.id/press-kit", changeFrequency: "monthly", priority: 0.6 },
    { url: "https://thedryingmemories.id/kirim", changeFrequency: "monthly", priority: 0.6 },
    ...catatan,
  ];
}
