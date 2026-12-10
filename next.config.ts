import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 800, 1024, 1280, 1600, 1920],
  },
  poweredByHeader: false,
};

export default nextConfig;
