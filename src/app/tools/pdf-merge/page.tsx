import { ToolPage } from "@/components/tools/tool-page";
import { PdfMergeTool } from "@/components/tools/pdf-merge";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Merge PDF Files – Combine PDFs in Any Order",
  description:
    "Combine several PDF files into one document. Reorder files, see page counts, and download the merged PDF. Runs entirely in your browser.",
  path: "/tools/pdf-merge/",
});

const faq = [
  { q: "How many PDFs can I merge?", a: "Up to 20 files at once, each up to 100 MB." },
  {
    q: "Why is one of my files marked as unreadable?",
    a: "It may be password-protected or damaged. Open it in a PDF reader and save a copy without a password, then add it again.",
  },
  {
    q: "Are bookmarks kept?",
    a: "Pages and their content are kept. Bookmarks and form fields from the original files are not carried over.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="pdf-merge"
      title="PDF Merge"
      intro="Join multiple PDF files into a single document, in the order you choose."
      steps={[
        "Add two or more PDF files.",
        "Put them in order by dragging or with the arrow buttons. Each file shows its page count.",
        "Enter a file name and press Merge.",
        "Download the merged PDF.",
      ]}
      about={
        <>
          <h2>Before you merge</h2>
          <p>
            Every file is checked first. Password-protected or damaged PDFs are marked and skipped, so they can&apos;t break the merged
            file. Pages are copied as they are, without re-compressing, so quality doesn&apos;t change.
          </p>
        </>
      }
      faq={faq}
    >
      <PdfMergeTool />
    </ToolPage>
  );
}
