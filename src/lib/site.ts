export const siteConfig = {
  name: "FormFit India",
  tagline: "Prepare your files. Apply with confidence.",
  description:
    "Free browser-based tools to resize, compress, crop and convert photos, signatures and PDFs for online application forms, exams and admissions in India.",
  // Full public URL including the GitHub Pages sub-path, no trailing slash.
  url: "https://nishantdwivedi1998.github.io/formfit-india",
  locale: "en_IN",
  githubUrl: "https://github.com/nishantdwivedi1998/formfit-india",
  issuesUrl: "https://github.com/nishantdwivedi1998/formfit-india/issues",
  // TODO: set a public contact email. Until then the Contact page points to GitHub issues.
  contactEmail: "",
  // Google Search Console "HTML tag" verification code (only the content value).
  // Leave empty to skip the meta tag.
  googleSiteVerification: "_F_Ia5ls1N3YFDGe5P5by4QgjkDyen7YRaRog2EuRUA",
} as const;

/** Absolute URL for a route, e.g. absoluteUrl("/tools/pdf-merge/"). */
export function absoluteUrl(path = "/"): string {
  const clean = path.startsWith("/") ? path : "/" + path;
  return siteConfig.url + clean;
}
