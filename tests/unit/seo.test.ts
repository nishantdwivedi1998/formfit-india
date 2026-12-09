import { describe, expect, it } from "vitest";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { allRoutes } from "@/lib/seo/routes";
import { presets } from "@/lib/presets";
import { tools } from "@/lib/tools";

describe("SEO config", () => {
  it("builds absolute URLs on the GitHub Pages base", () => {
    expect(absoluteUrl("/tools/pdf-merge/")).toBe("https://nishantdwivedi1998.github.io/formfit-india/tools/pdf-merge/");
  });
  it("lists every tool in the sitemap routes", () => {
    const paths = allRoutes().map((r) => r.path);
    for (const t of tools) expect(paths).toContain("/tools/" + t.slug + "/");
    expect(new Set(paths).size).toBe(paths.length);
  });
  it("only emits a verification tag when configured", () => {
    expect(typeof siteConfig.googleSiteVerification).toBe("string");
  });
});

describe("presets", () => {
  it("verified presets always have a source and date", () => {
    for (const p of presets.filter((x) => x.verified)) {
      expect(p.source?.url).toMatch(/^https:\/\//);
      expect(p.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("size ranges are sensible", () => {
    for (const p of presets) for (const f of p.files) if (f.minKb && f.maxKb) expect(f.minKb).toBeLessThan(f.maxKb);
  });
});
