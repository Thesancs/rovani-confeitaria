import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 65, 70, 75, 80],
    minimumCacheTTL: 2678400,
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  webpack(config) {
    // CSS e JS da vitrine entram inline no HTML como texto.
    config.module.rules.push({ test: /\.txt$/, type: "asset/source" });
    return config;
  },
  experimental: { serverActions: { bodySizeLimit: "6mb" }, inlineCss: true, optimizePackageImports: ["lucide-react"] },
};

export default nextConfig;
