import { ToolPage } from "@/components/tools/tool-page";
import { ImageConverterTool } from "@/components/tools/image-converter";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Convert JPG to PNG, PNG to JPG, WebP to JPG and More",
  description:
    "Convert images between JPG, PNG and WebP one at a time or in batches. Download each file or everything as a ZIP. Runs in your browser.",
  path: "/tools/image-converter/",
});

const faq = [
  { q: "Which conversions are supported?", a: "JPG to PNG, PNG to JPG, JPG to WebP, PNG to WebP, WebP to JPG and WebP to PNG." },
  {
    q: "Is transparency kept?",
    a: "Yes, when converting to PNG or WebP. JPG has no transparency, so transparent areas are filled with the background colour you choose.",
  },
  {
    q: "Why can't I create WebP files?",
    a: "Some older browsers (notably older Safari versions) can't save WebP. The tool tells you if that happens; JPG and PNG work everywhere.",
  },
  { q: "How many files can I convert at once?", a: "Up to 30 images. They are processed one at a time to keep your device responsive." },
];

export default function Page() {
  return (
    <ToolPage
      slug="image-converter"
      title="Image Format Converter"
      intro="Convert JPG, PNG and WebP images to another format, one file or a whole batch at once."
      steps={[
        "Choose the output format.",
        "Add one or more images.",
        "Press Convert. Each file shows its own status.",
        "Download files one by one, or all of them as a ZIP.",
      ]}
      about={
        <>
          <h2>Which format should I use?</h2>
          <ul>
            <li>
              <strong>JPG</strong> is accepted almost everywhere and is best for photos.
            </li>
            <li>
              <strong>PNG</strong> is lossless and supports transparency; good for screenshots and graphics, but files are larger.
            </li>
            <li>
              <strong>WebP</strong> is smaller than JPG at similar quality, but many application portals don&apos;t accept it yet.
            </li>
          </ul>
        </>
      }
      faq={faq}
    >
      <ImageConverterTool />
    </ToolPage>
  );
}
