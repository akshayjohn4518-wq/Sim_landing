import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes a self-contained site to ./out,
 * served as a Render static site (no server, never sleeps).
 * There is no image optimizer at runtime, so a custom loader serves
 * pre-generated size variants (see scripts/make-variants.mjs).
 */
const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [400, 640, 1080, 1600, 2560],
    imageSizes: [200, 400],
  },
};

export default nextConfig;
