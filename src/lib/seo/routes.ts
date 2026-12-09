import { tools, toolHref } from "@/lib/tools";
import { guides } from "@/lib/content/guides";

/** Every indexable route, used for the sitemap. */
export function allRoutes(): { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly"; lastModified?: string }[] {
  return [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/tools/", priority: 0.9, changeFrequency: "monthly" },
    ...tools.map((t) => ({ path: toolHref(t.slug), priority: 0.9, changeFrequency: "monthly" as const })),
    { path: "/presets/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guides/", priority: 0.7, changeFrequency: "monthly" },
    ...guides.map((g) => ({
      path: "/guides/" + g.slug + "/",
      priority: 0.6,
      changeFrequency: "monthly" as const,
      lastModified: g.updated,
    })),
    { path: "/faq/", priority: 0.5, changeFrequency: "monthly" },
    { path: "/about/", priority: 0.4, changeFrequency: "yearly" },
    { path: "/contact/", priority: 0.3, changeFrequency: "yearly" },
    { path: "/privacy-policy/", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms/", priority: 0.2, changeFrequency: "yearly" },
    { path: "/disclaimer/", priority: 0.2, changeFrequency: "yearly" },
    { path: "/cookie-policy/", priority: 0.2, changeFrequency: "yearly" },
  ];
}
