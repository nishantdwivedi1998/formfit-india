import { ToolPage } from "@/components/tools/tool-page";
import { SignatureResizerTool } from "@/components/tools/signature-resizer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Signature Resizer – Crop, Clean and Compress a Signature",
  description:
    "Crop your signature, trim extra whitespace, whiten the paper background and resize it to the pixels and KB your application form needs.",
  path: "/tools/signature-resizer/",
});

const faq = [
  {
    q: "What is the best way to capture my signature?",
    a: "Sign with a black or dark blue pen on plain white paper. Photograph it in good, even light without shadows, holding the phone parallel to the paper.",
  },
  {
    q: "What does “Clean white background” do?",
    a: "It turns light grey or off-white paper into pure white, which usually looks cleaner and compresses better. If faint strokes disappear, lower the threshold.",
  },
  {
    q: "Will my signature be accepted by the portal?",
    a: "We can't promise that. Each portal sets its own rules. Check the dimensions, size and format in the official instructions before uploading.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="signature-resizer"
      title="Signature Resizer"
      intro="Turn a photo or scan of your signature into a clean, correctly sized file for online forms."
      steps={[
        "Upload a photo or scan of your signature.",
        "Drag on the image to crop it, or press “Trim whitespace” to crop automatically.",
        "Keep “Clean white background” on for scans and phone photos.",
        "Enter the required width and height and, if needed, a maximum size in KB.",
        "Create the file, check the preview and download it.",
      ]}
      faq={faq}
    >
      <SignatureResizerTool />
    </ToolPage>
  );
}
