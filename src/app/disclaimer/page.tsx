import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Disclaimer",
  description: "FormFit India is an independent tool and is not affiliated with any government body or exam authority.",
  path: "/disclaimer/",
});

export default function DisclaimerPage() {
  return (
    <LegalPage title="Disclaimer" updated="9 December 2026">
      <h2>Not affiliated</h2>
      <p>
        {siteConfig.name} is an independent project. It is not affiliated with, endorsed by or connected to any government, ministry, exam
        board, recruitment agency, bank, university or other authority. Names of exams and organisations are used only to describe their
        published requirements.
      </p>
      <h2>Requirements may change</h2>
      <p>
        <strong>Application requirements may change. Always verify the latest instructions on the official application portal.</strong>{" "}
        Each verified <Link href="/presets/">preset</Link> links to the document it came from and shows when it was last checked. General presets
        are only starting points.
      </p>
      <h2>Results</h2>
      <p>
        Compression and conversion results depend on your files and browser. File sizes shown are measured from the actual output, but the site
        can&apos;t promise that a particular size or quality can always be reached, or that a portal will accept a file.
      </p>
      <h2>External links</h2>
      <p>Links to official websites are provided for convenience. Their content is the responsibility of their owners.</p>
    </LegalPage>
  );
}
