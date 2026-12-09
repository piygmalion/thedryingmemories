import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
    // Dua layout akar (Inggris dan Indonesia) dan satu untuk admin: 404 memakai app/global-not-found.tsx.
    globalNotFound: true,
  },
  // Halaman /lapor: HTML statis ringan di public/lapor/ untuk ponsel murah dan sinyal lemah.
  async rewrites() {
    return [{ source: "/lapor", destination: "/lapor/index.html" }];
  },
  async headers() {
    return [
      {
        source: "/lapor/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/lapor" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
    ];
  },
};

export default nextConfig;
