import { ToolPage } from "@/components/tools/tool-page";
import { ImageToPdfTool } from "@/components/tools/image-to-pdf";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Image to PDF – Combine JPG and PNG Photos into One PDF",
  description:
    "Combine photos and scans into a single PDF. Reorder and rotate pages, pick A4, Letter or custom size, margins and fit. Free and private.",
  path: "/tools/image-to-pdf/",
});

const faq = [
  { q: "Can I mix portrait and landscape photos?", a: "Yes. With orientation set to Auto, each page turns to match its image." },
  {
    q: "What does “Image size” page mean?",
    a: "Each page is made exactly the size of its image (at 96 pixels per inch), with no margins.",
  },
  { q: "Is there a limit on images?", a: "Up to 30 images per PDF, each up to 25 MB." },
];

export default function Page() {
  return (
    <ToolPage
      slug="image-to-pdf"
      title="Image to PDF"
      intro="Combine photos or scanned pages into one PDF. Reorder, rotate, and choose the page size, margins and fit."
      steps={[
        "Add your images (JPG, PNG or WebP).",
        "Drag them into order, or use the arrow buttons. Rotate any page that's sideways.",
        "Choose page size, orientation, margins and how the image fits the page.",
        "Check the layout preview, name the file and create the PDF.",
      ]}
      about={
        <>
          <h2>Keeping the PDF small</h2>
          <p>
            Each image is embedded as a JPEG at up to about 300 DPI for its printed size, which is plenty for printing and keeps the file
            reasonable. Images are processed one at a time so large batches don&apos;t run out of memory. If the PDF is still too big for a
            form, run it through the PDF Compressor.
          </p>
        </>
      }
      faq={faq}
    >
      <ImageToPdfTool />
    </ToolPage>
  );
}
