import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev overlay composites itself into screenshots and design reviews,
  // where it is indistinguishable from a shipped element.
  devIndicators: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
};

export default nextConfig;
