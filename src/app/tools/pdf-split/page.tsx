import { ToolPage } from "@/components/tools/tool-page";
import { PdfSplitTool } from "@/components/tools/pdf-split";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Split PDF – Extract Pages or Page Ranges",
  description:
    "Extract selected pages from a PDF, split it into page ranges, or save every page separately. Download one PDF or a ZIP. No upload.",
  path: "/tools/pdf-split/",
});

const faq = [
  { q: "Does splitting change quality?", a: "No. Pages are copied exactly as they are." },
  {
    q: "Can I reorder pages?",
    a: "Selected pages are kept in their original order. To change the order, split the pages out and combine them with PDF Merge.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="pdf-split"
      title="PDF Split"
      intro="Pull out the pages you need from a PDF, or split it into several smaller files."
      steps={[
        "Choose a PDF. The page count is shown.",
        "Pick a mode: selected pages into one PDF, each range as its own PDF, or every page separately.",
        "Type the pages, such as 1-3, 5, 8-.",
        "Download each file, or all of them as a ZIP.",
      ]}
      about={
        <>
          <h2>Writing page ranges</h2>
          <ul>
            <li>
              <strong>3</strong> means page 3 only.
            </li>
            <li>
              <strong>2-5</strong> means pages 2 to 5.
            </li>
            <li>
              <strong>8-</strong> means page 8 to the last page.
            </li>
            <li>
              Separate several with commas: <strong>1, 3-4, 9-</strong>.
            </li>
          </ul>
        </>
      }
      faq={faq}
    >
      <PdfSplitTool />
    </ToolPage>
  );
}
