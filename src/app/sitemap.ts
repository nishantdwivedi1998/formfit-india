import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { allRoutes } from "@/lib/seo/routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const buildDate = new Date().toISOString().slice(0, 10);
  return allRoutes().map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: r.lastModified ?? buildDate,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
