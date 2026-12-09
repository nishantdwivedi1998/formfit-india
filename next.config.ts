import type { NextConfig } from "next";

// GitHub Pages serves the site from /formfit-india. Set NEXT_PUBLIC_BASE_PATH=""
// when deploying to a domain root.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/formfit-india";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
