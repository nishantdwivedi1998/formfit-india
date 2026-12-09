import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description: "FormFit India does not use cookies.",
  path: "/cookie-policy/",
});

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" updated="9 December 2026">
      <p>{siteConfig.name} does not set any cookies, and it doesn&apos;t use similar storage such as localStorage to track you.</p>
      <p>Your files are kept only in memory while a tool is open and are never stored in cookies or browser storage.</p>
      <p>
        If advertising or analytics that need cookies are ever added, this page will be updated first and you will be asked for consent
        where the law requires it.
      </p>
    </LegalPage>
  );
}
