import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About FormFit India",
  description: "Why FormFit India exists, how its tools work in your browser, and what it does and doesn't do.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <LegalPage title="About FormFit India" intro={siteConfig.tagline}>
      <p>
        Almost every online application in India asks for a photo, a signature and a few documents, each with its own pixel size, KB limit
        and format. Getting a phone photo down to “20–50 KB, 200 × 230 pixels” shouldn&apos;t need desktop software or an app full of ads.
      </p>
      <p>
        FormFit India is a small set of free tools built for exactly that job: resize and compress photos, prepare signatures, convert image
        formats, and merge, split, compress or convert PDFs.
      </p>
      <h2>How it works</h2>
      <p>
        Every tool runs inside your web browser. When you choose a file, it is read and processed on your own device with standard browser
        features (Canvas, Web Workers) and open-source libraries (pdf-lib, PDF.js, JSZip). The site is a set of static pages; there is no
        server that receives your files.
      </p>
      <h2>What we don&apos;t do</h2>
      <ul>
        <li>We are not affiliated with any government body, exam board, bank or university, and we don&apos;t use their logos.</li>
        <li>We can&apos;t guarantee a portal will accept a file. We help you meet the published requirements; the portal decides.</li>
        <li>There are no accounts, and we don&apos;t sell or share anything about you.</li>
      </ul>
      <h2>Open source</h2>
      <p>
        The source code is public on{" "}
        <a href={siteConfig.githubUrl} rel="noopener noreferrer">
          GitHub
        </a>
        . If something doesn&apos;t work, please <Link href="/contact/">get in touch</Link>.
      </p>
    </LegalPage>
  );
}
