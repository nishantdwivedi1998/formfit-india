import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms for using FormFit India's free browser-based file tools.",
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="9 December 2026">
      <p>By using {siteConfig.name} (“the site”), you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>
      <h2>The service</h2>
      <p>
        The site provides free tools that process images and PDFs in your browser. No account is needed. Tools may change, be improved or be
        removed at any time.
      </p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Only process files you have the right to use.</li>
        <li>Check every output file before submitting it anywhere. You are responsible for what you upload to third-party portals.</li>
        <li>Don&apos;t use the site to break any law or to forge or alter official documents.</li>
      </ul>
      <h2>No guarantee of acceptance</h2>
      <p>
        Presets and tools help you meet published requirements, but application portals make their own decisions. The site does not
        guarantee that any file will be accepted. Always follow the official instructions.
      </p>
      <h2>Provided “as is”</h2>
      <p>
        The site is provided free of charge and “as is”, without warranties of any kind. To the extent permitted by law, the site owner is
        not liable for any loss arising from its use, including rejected applications, missed deadlines or lost data. Keep your original
        files.
      </p>
      <h2>Open-source software</h2>
      <p>The site uses open-source libraries, each under its own licence.</p>
      <h2>Changes</h2>
      <p>These terms may be updated. The date above shows the latest version. Continued use means you accept the updated terms.</p>
    </LegalPage>
  );
}
