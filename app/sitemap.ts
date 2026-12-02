import type { MetadataRoute } from "next";
import { adaCatatan, daftarCatatan } from "@/lib/catatan";

export default function sitemap(): MetadataRoute.Sitemap {
  const catatan: MetadataRoute.Sitemap = adaCatatan()
    ? [
        { url: "https://thedryingmemories.id/catatan", changeFrequency: "weekly", priority: 0.7 },
        ...daftarCatatan().map((t) => ({ url: `https://thedryingmemories.id/catatan/${t.slug}`, lastModified: t.tanggal, changeFrequency: "monthly" as const, priority: 0.5 })),
      ]
    : [];
  return [
    { url: "https://thedryingmemories.id/", changeFrequency: "weekly", priority: 1 },
    { url: "https://thedryingmemories.id/press-kit", changeFrequency: "monthly", priority: 0.6 },
    { url: "https://thedryingmemories.id/kirim", changeFrequency: "monthly", priority: 0.6 },
    ...catatan,
  ];
}
