import { ToolPage } from "@/components/tools/tool-page";
import { PhotoResizerTool } from "@/components/tools/photo-resizer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Photo Resizer – Resize Image to Pixels or Percentage",
  description:
    "Resize a photo to exact width and height in pixels, by percentage, or to square, 4:3, 3:2 and 16:9 without stretching. Free and in your browser.",
  path: "/tools/photo-resizer/",
});

const faq = [
  {
    q: "Will resizing stretch my photo?",
    a: "No. With “Maintain aspect ratio” on (the default) the other side is calculated for you. Choosing a ratio like Square crops the centre instead of stretching. Only turning the aspect lock off stretches the image.",
  },
  {
    q: "Can I make a photo bigger?",
    a: "Yes, up to 200% or by typing larger dimensions, but enlarging cannot add detail, so the result may look soft.",
  },
  {
    q: "Does resizing reduce file size?",
    a: "Usually, yes. Fewer pixels means less data. For a specific KB limit, use the Exact KB tool after resizing, or enter the dimensions there directly.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="photo-resizer"
      title="Photo Resizer"
      intro="Change the width and height of a photo in pixels or by percentage, or crop it to a common aspect ratio."
      steps={[
        "Upload a photo.",
        "Choose an aspect ratio, or keep the original.",
        "Type the width or height in pixels, or switch to percentage and move the slider.",
        "Check the new dimensions in the preview and download.",
      ]}
      about={
        <>
          <h2>Pixels and aspect ratio</h2>
          <p>
            Forms usually give photo dimensions in pixels (px), for example 200 × 230 px. The aspect ratio is the width divided by the
            height. If your photo has a different ratio from the one required, crop it to that ratio first so nothing gets squashed.
          </p>
        </>
      }
      faq={faq}
    >
      <PhotoResizerTool />
    </ToolPage>
  );
}
