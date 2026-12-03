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
};

export default nextConfig;
