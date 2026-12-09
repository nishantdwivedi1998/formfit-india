import { ToolPage } from "@/components/tools/tool-page";
import { PdfToJpgTool } from "@/components/tools/pdf-to-jpg";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "PDF to JPG – Convert PDF Pages to Images",
  description:
    "Convert PDF pages to JPG or PNG images at 72–300 DPI. Pick the pages, download images one by one or as a ZIP. Processed in your browser.",
  path: "/tools/pdf-to-jpg/",
});

const faq = [
  {
    q: "Why is it slow for big PDFs?",
    a: "Each page is drawn on your device. Long documents at high DPI need a lot of memory and time, especially on phones. Convert fewer pages at a time if needed.",
  },
  { q: "Does it work with scanned PDFs?", a: "Yes. Scanned and text PDFs both work." },
];

export default function Page() {
  return (
    <ToolPage
      slug="pdf-to-jpg"
      title="PDF to JPG"
      intro="Turn pages of a PDF into JPG or PNG images, for forms that only accept images."
      steps={[
        "Choose a PDF.",
        "Enter the pages to convert, or leave empty for all.",
        "Pick JPG or PNG, quality and resolution.",
        "Convert, then download images individually or as a ZIP.",
      ]}
      about={
        <>
          <h2>Choosing a resolution</h2>
          <p>
            DPI is the number of pixels per inch of the page. At 150 DPI an A4 page becomes about 1240 × 1754 pixels, which is clear on
            screen and fine for most uploads. 300 DPI doubles each side and makes much bigger files. If a form has a KB limit, convert at
            150 DPI and then use the Exact KB tool.
          </p>
        </>
      }
      faq={faq}
    >
      <PdfToJpgTool />
    </ToolPage>
  );
}
