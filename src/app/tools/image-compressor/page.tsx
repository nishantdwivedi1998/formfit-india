import { ToolPage } from "@/components/tools/tool-page";
import { ImageCompressorTool } from "@/components/tools/image-compressor";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Image Compressor – Reduce JPG, PNG and WebP Size Online",
  description:
    "Compress JPG, PNG and WebP images in your browser with a quality slider, live preview and real output size. No upload, no sign-up.",
  path: "/tools/image-compressor/",
});

const faq = [
  {
    q: "How much smaller will my image get?",
    a: "It depends on the image. Large camera photos often shrink a lot, while images that are already compressed may barely change. The tool shows the real output size and the percentage saved before you download.",
  },
  {
    q: "Why is there no quality slider for PNG?",
    a: "PNG is a lossless format, so re-saving it keeps every pixel. To make a PNG smaller, reduce its width or convert it to JPG or WebP.",
  },
  {
    q: "What happens to transparent areas if I choose JPG?",
    a: "JPG can't store transparency, so you pick a background colour (white by default) and transparent areas are filled with it.",
  },
  {
    q: "I need a specific size like 50 KB. Which tool should I use?",
    a: "Use the Exact KB compressor. It searches for the best quality that fits under your limit automatically.",
  },
];

export default function Page() {
  return (
    <ToolPage
      slug="image-compressor"
      title="Image Compressor"
      intro="Reduce the file size of JPG, PNG and WebP images. Adjust the quality, compare sizes and download the result."
      steps={[
        "Choose an image from your phone or computer.",
        "Pick a quality preset or move the slider. The preview updates automatically.",
        "Optionally change the output format or set a maximum width.",
        "Check the output size and download the compressed image.",
      ]}
      about={
        <>
          <h2>How the compression works</h2>
          <p>
            The image is redrawn on a canvas in your browser and saved again using the format and quality you choose. JPG and WebP are lossy
            formats: lower quality removes fine detail to save space. Reducing the width also helps, because fewer pixels means less data.
          </p>
          <p>
            Your original file is not changed. If the output turns out larger than the original, the tool tells you so you can keep the
            original instead.
          </p>
        </>
      }
      faq={faq}
    >
      <ImageCompressorTool />
    </ToolPage>
  );
}
