import { ToolPage } from "@/components/tools/tool-page";
import { PdfCompressorTool } from "@/components/tools/pdf-compressor";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Compress PDF – Reduce PDF File Size in Your Browser",
  description:
    "Reduce PDF size without uploading it. Try a lossless clean-up first, or rebuild scanned PDFs as lighter images. Shows the real result size.",
  path: "/tools/pdf-compressor/",
});

const faq = [
  {
    q: "Will compression reduce quality?",
    a: "The lossless method doesn't change quality at all. “Rebuild as images” does reduce resolution, so always check the result before uploading it.",
  },
  { q: "Can I compress a password-protected PDF?", a: "No. Remove the password first using the program that created it, then try again." },
  {
    q: "What size will I get?",
    a: "It depends entirely on the PDF. The tool shows the real output size and tells you when compression wasn't useful.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="pdf-compressor"
      title="PDF Compressor"
      intro="Reduce the size of a PDF on your device. See the real before and after sizes, and keep your original if the saving is too small."
      steps={[
        "Choose a PDF.",
        "Start with “Lossless clean-up”, which keeps everything exactly as it is.",
        "If the PDF is a scan and still too large, choose “Rebuild as images” and a strength.",
        "Compare the sizes and download the result if it's smaller.",
      ]}
      about={
        <>
          <h2>Why some PDFs barely shrink</h2>
          <p>
            Most PDFs are already compressed internally. A browser can&apos;t re-compress the images inside a PDF the way desktop software
            can, so the lossless method only removes unused data and writes the structure more compactly.
          </p>
          <p>
            For scanned documents, “Rebuild as images” redraws every page as a JPEG at a lower resolution. This often makes scans much
            smaller, but text becomes part of the image: it can&apos;t be selected, searched or copied. It is never applied unless you
            choose it.
          </p>
        </>
      }
      faq={faq}
    >
      <PdfCompressorTool />
    </ToolPage>
  );
}
