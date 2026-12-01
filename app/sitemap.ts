import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://thedryingmemories.id/", changeFrequency: "weekly", priority: 1 },
    { url: "https://thedryingmemories.id/press-kit", changeFrequency: "monthly", priority: 0.6 },
  ];
}
