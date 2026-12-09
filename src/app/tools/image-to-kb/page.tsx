import { ToolPage } from "@/components/tools/tool-page";
import { ImageToKbTool } from "@/components/tools/image-to-kb";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Compress Photo to 20 KB, 50 KB, 100 KB or Any Size",
  description:
    "Compress a photo or scan to a target size in KB for online forms. Shows the real final size and keeps the best quality that fits under your limit.",
  path: "/tools/image-to-kb/",
});

const faq = [
  {
    q: "Will the file be exactly 50 KB?",
    a: "Usually it will be a little under, for example 48–49 KB. The tool picks the highest quality that does not go over your limit, because most forms reject files that are even 1 byte too large.",
  },
  {
    q: "What is the difference between target size and maximum allowed size?",
    a: "The target is the size the tool aims for. The maximum is the hard limit from your form. If the target can't be reached but the file is still within the maximum, you'll be told and can still download it.",
  },
  {
    q: "How do you count a KB?",
    a: "1 KB = 1024 bytes, which is how Windows, Android and most upload checks count. The optional 2% safety margin keeps the file slightly below the limit in case a portal counts differently.",
  },
  {
    q: "Why couldn't my target be reached?",
    a: "Very small limits on large images can't be reached by lowering quality alone. Turn on “Reduce dimensions”, choose “Keep dimensions” (which allows lower quality), or enter the pixel dimensions your form asks for.",
  },
  { q: "Is the KB value shown real?", a: "Yes. The size shown is measured from the exact file you download." },
];

export default function Page() {
  return (
    <ToolPage
      slug="image-to-kb"
      title="Compress Image to Exact KB"
      intro="Make a photo fit an upload limit such as 20 KB, 50 KB or 100 KB. The tool finds the best quality that stays within your maximum."
      steps={[
        "Upload your photo or scanned image.",
        "Enter the target size in KB, or tap a quick size. Add the form's minimum and maximum if it has them.",
        "Enter pixel dimensions if the form asks for them, then choose the output format.",
        "Press Compress, check the final size and preview, and download.",
      ]}
      about={
        <>
          <h2>How it reaches the size</h2>
          <p>
            JPG and WebP quality can be set from 0 to 100%. The tool first tries a high quality. If that is too big, it uses a binary
            search: it tries a quality halfway between the last too-big and last small-enough result, and repeats a few times until it finds
            the highest quality under your limit. If even the lowest quality you allowed is too large, it reduces the dimensions step by
            step (when that option is on).
          </p>
          <p>
            The search has a fixed number of attempts, so it always finishes. If the target can&apos;t be reached, the tool says so instead
            of showing a fake size.
          </p>
          <h2>Tips for exam photos</h2>
          <ul>
            <li>Read the official notification for the exact size range, dimensions and format.</li>
            <li>Enter the required dimensions first. A smaller image needs less compression and looks better.</li>
            <li>If there is a minimum size, enter it so you get a warning when the file is too small.</li>
          </ul>
        </>
      }
      faq={faq}
    >
      <ImageToKbTool />
    </ToolPage>
  );
}
