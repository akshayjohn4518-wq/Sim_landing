import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes a self-contained site to ./out,
 * served as a Render static site (no server, never sleeps).
 * Images are pre-sized WebP from the art/mockup scripts, so the runtime
 * image optimizer isn't needed.
 */
const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
