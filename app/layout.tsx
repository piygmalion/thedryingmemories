import type { Metadata, Viewport } from "next";
import { Anton, Spectral, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const spectral = Spectral({ weight: ["400", "500"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-spectral", display: "swap" });
const plex = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex", display: "swap" });

const deskripsi =
  "Film dokumenter 45 menit tentang banjir ekologis Aceh–Sumatra, November 2025, dari ingatan tiga warga yang terlibat. Arsip warga untuk merawat ingatan.";

export const metadata: Metadata = {
  metadataBase: new URL("https://thedryingmemories.id"),
  title: { default: "Ketika Ingatan Mengering · The Drying Memory", template: "%s · The Drying Memories" },
  description: deskripsi,
  icons: {
    icon: [{ url: "/assets/brand/favicon.svg", type: "image/svg+xml" }, { url: "/assets/brand/favicon-32.png", sizes: "32x32" }],
    apple: "/assets/brand/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "The Drying Memories",
    title: "Ketika Ingatan Mengering · The Drying Memory",
    description: "Air surut. Ingatan jangan mengering. Perhatian jangan surut. Film dokumenter tentang banjir ekologis Aceh–Sumatra 2025.",
    images: [{ url: "/assets/og/og-dark.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/assets/og/og-dark.png"] },
};

export const viewport: Viewport = { themeColor: "#2E302D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${anton.variable} ${spectral.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
