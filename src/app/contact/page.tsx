import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Report a problem, suggest a preset or ask a question about FormFit India.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <LegalPage title="Contact" intro="Found a bug, a wrong preset or a tool that would help? I'd like to hear about it.">
      {siteConfig.contactEmail ? (
        <p>
          Email: <a href={"mailto:" + siteConfig.contactEmail}>{siteConfig.contactEmail}</a>
        </p>
      ) : null}
      <p>
        You can also open an issue on{" "}
        <a href={siteConfig.issuesUrl} rel="noopener noreferrer">
          GitHub
        </a>
        . It&apos;s the quickest way to report a bug, and you can follow the fix.
      </p>
      <h2>When reporting a problem</h2>
      <ul>
        <li>Mention the tool, your browser and device (for example “Exact KB, Chrome on Android”).</li>
        <li>Describe what you expected and what happened.</li>
        <li>
          <strong>Please don&apos;t send your documents, photos or signatures.</strong> Describe the file instead (type, size, dimensions).
        </li>
      </ul>
      <h2>Preset corrections</h2>
      <p>If an exam preset is out of date, please include a link to the official notification so it can be checked and updated.</p>
    </LegalPage>
  );
}
