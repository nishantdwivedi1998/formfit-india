import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "FormFit",
    description: siteConfig.description,
    start_url: base + "/",
    scope: base + "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d4ed8",
    icons: [
      { src: base + "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: base + "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
