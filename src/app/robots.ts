import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

// Note: crawlers only read robots.txt from the domain root. On a GitHub Pages
// project site this file lives under /formfit-india/, so submit the sitemap in
// Search Console as well. With a custom domain it works as normal.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
