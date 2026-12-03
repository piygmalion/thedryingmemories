import type { Metadata, Viewport } from "next";
import { Anton, Spectral, IBM_Plex_Mono } from "next/font/google";
import "@/app/globals.css";
import type { Bahasa } from "./i18n";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const spectral = Spectral({ weight: ["400", "500"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-spectral", display: "swap" });
const plex = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex", display: "swap" });

const IKON: Metadata["icons"] = {
  icon: [{ url: "/assets/brand/favicon.svg", type: "image/svg+xml" }, { url: "/assets/brand/favicon-32.png", sizes: "32x32" }],
  apple: "/assets/brand/apple-touch-icon.png",
};

const TEKS = {
  en: {
    judul: "The Drying Memory · Ketika Ingatan Mengering",
    deskripsi:
      "A 45-minute documentary about the ecological flood that struck Aceh and Sumatra in November 2025, told through the memories of three people who lived it. A citizen archive for keeping memory alive.",
    og: "The water has receded. Memory must not dry up. Attention must not recede. A documentary about the 2025 ecological flood in Aceh and Sumatra.",
    locale: "en_GB",
    localeLain: "id_ID",
  },
  id: {
    judul: "Ketika Ingatan Mengering · The Drying Memory",
    deskripsi:
      "Film dokumenter 45 menit tentang banjir ekologis Aceh–Sumatra, November 2025, dari ingatan tiga warga yang terlibat. Arsip warga untuk merawat ingatan.",
    og: "Air surut. Ingatan jangan mengering. Perhatian jangan surut. Film dokumenter tentang banjir ekologis Aceh–Sumatra 2025.",
    locale: "id_ID",
    localeLain: "en_GB",
  },
};

/** Metadata dasar tiap bahasa, dipakai layout akar (en) dan (id). */
export function metadataAkar(bahasa: Bahasa): Metadata {
  const t = TEKS[bahasa];
  return {
    metadataBase: new URL("https://thedryingmemories.id"),
    title: { default: t.judul, template: "%s · The Drying Memories" },
    description: t.deskripsi,
    icons: IKON,
    openGraph: {
      type: "website",
      locale: t.locale,
      alternateLocale: [t.localeLain],
      siteName: "The Drying Memories",
      title: t.judul,
      description: t.og,
      images: [{ url: "/assets/og/og-dark.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: ["/assets/og/og-dark.png"] },
  };
}

export const viewportAkar: Viewport = { themeColor: "#2E302D" };

/** Kerangka <html> yang sama untuk semua layout akar, hanya atribut lang yang berbeda. */
export function Akar({ bahasa, children }: { bahasa: Bahasa; children: React.ReactNode }) {
  return (
    <html lang={bahasa} className={`${anton.variable} ${spectral.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
