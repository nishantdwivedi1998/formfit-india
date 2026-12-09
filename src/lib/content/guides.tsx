import Link from "next/link";
import { Figure, ImagesToPdfDiagram, QualitySearchDiagram, SignatureTrimDiagram } from "@/components/guides/illustrations";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  published: string;
  updated: string;
  related: string[];
  limitations: string[];
  body: React.ReactNode;
}

const T = (slug: string, label: string) => <Link href={"/tools/" + slug + "/"}>{label}</Link>;

export const guides: Guide[] = [
  {
    slug: "resize-photo-to-50kb",
    title: "How to resize a photo to 50 KB",
    description: "Get a photo under 50 KB (or any limit) for an online form without making it blurry, step by step.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["image-to-kb", "photo-resizer", "image-compressor"],
    limitations: [
      "The result is usually slightly under the limit rather than exactly on it, because going over would get the file rejected.",
      "Very small limits on large photos need smaller dimensions; quality alone may not be enough.",
    ],
    body: (
      <>
        <p>
          Many forms ask for a photo “between 20 KB and 50 KB”. A phone photo is usually 2–5 MB, so it needs to be made about 50–100 times
          smaller. The trick is to do it in the right order: first set the dimensions, then compress.
        </p>
        <h2>Steps</h2>
        <ol>
          <li>
            Find the exact requirement in your notification: dimensions in pixels (if given), minimum and maximum KB, and format. Our{" "}
            <Link href="/presets/">presets</Link> list some exams with source links.
          </li>
          <li>Open the {T("image-to-kb", "Exact KB compressor")} and choose your photo.</li>
          <li>
            Enter <strong>50</strong> as the target. If the form has a minimum, enter it too.
          </li>
          <li>
            If the form gives pixel dimensions (for example 200 × 230), type them in and turn off “Keep aspect ratio” so the output is
            exactly that size.
          </li>
          <li>
            Press <strong>Compress</strong>. Check the final size and the preview, then download.
          </li>
        </ol>
        <h2>What happens behind the scenes</h2>
        <p>
          JPG quality goes from 0 to 100%. The tool tries a high quality first, then keeps halving the gap between the last result that was
          too big and the last one that fitted. After a few tries it lands on the highest quality under your limit.
        </p>
        <Figure caption="Each try narrows the range. The last green bar is the best quality that stays under 50 KB.">
          <QualitySearchDiagram />
        </Figure>
        <h2>Tips for a clear photo at 50 KB</h2>
        <ul>
          <li>Crop to just your head and shoulders first. Fewer pixels of background means more detail for your face.</li>
          <li>Use a plain, light background. Busy backgrounds take up more bytes.</li>
          <li>Keep “Leave a 2% safety margin” on, in case the portal counts KB slightly differently.</li>
        </ul>
      </>
    ),
  },
  {
    slug: "compress-signature",
    title: "How to compress and resize a signature",
    description: "Turn a phone photo of your signature into a clean, small file that meets size and KB limits.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["signature-resizer", "image-to-kb", "photo-resizer"],
    limitations: [
      "Background cleaning works best on plain white paper. Ruled or coloured paper may leave marks.",
      "No tool can guarantee that a portal will accept a signature; follow the official instructions.",
    ],
    body: (
      <>
        <p>Signature limits are usually tiny, often 10–20 KB, and some portals also fix the dimensions, such as 140 × 60 pixels.</p>
        <h2>1. Capture it well</h2>
        <ul>
          <li>
            Sign on plain white paper with a black (or the required colour) pen. Some exams, like UPSC, ask for three signatures one below
            the other; check yours.
          </li>
          <li>Photograph in daylight, phone held flat above the paper, with no shadow from your hand or phone.</li>
        </ul>
        <h2>2. Clean and crop</h2>
        <ol>
          <li>Open the {T("signature-resizer", "Signature Resizer")} and choose the photo.</li>
          <li>
            Press <strong>Trim whitespace</strong> to crop tightly around the ink, or drag across the image to crop by hand.
          </li>
          <li>
            Keep <strong>Clean white background</strong> on. If thin strokes fade, lower the threshold a little.
          </li>
        </ol>
        <Figure caption="Trimming removes the empty margins, and cleaning turns grey paper into pure white.">
          <SignatureTrimDiagram />
        </Figure>
        <h2>3. Size and compress</h2>
        <ol>
          <li>Type the required width and height. With both set, the signature is centred on white without stretching.</li>
          <li>Enter the maximum KB and choose JPG (most portals ask for JPG).</li>
          <li>Create the file, check the preview and the size shown, and download.</li>
        </ol>
      </>
    ),
  },
  {
    slug: "multiple-photos-to-one-pdf",
    title: "How to convert multiple photos into one PDF",
    description: "Combine phone photos of documents into a single PDF in the right order, with the right page size.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["image-to-pdf", "pdf-compressor", "pdf-merge"],
    limitations: ["Up to 30 images per PDF.", "The PDF contains images, so text in it isn't selectable or searchable."],
    body: (
      <>
        <p>
          Portals often want all pages of a certificate or mark sheet in one PDF. If you photographed each page, you can combine them in a
          minute.
        </p>
        <Figure caption="Each photo becomes one page, in the order you set.">
          <ImagesToPdfDiagram />
        </Figure>
        <h2>Steps</h2>
        <ol>
          <li>Open {T("image-to-pdf", "Image to PDF")} and add all the photos at once.</li>
          <li>Put them in order. Drag them on a computer, or use the up and down arrows on a phone.</li>
          <li>Rotate any page that is sideways with the rotate button.</li>
          <li>
            Choose <strong>A4</strong>, <strong>Auto</strong> orientation, small margins and <strong>Fit</strong>. Check the layout preview.
          </li>
          <li>
            Name the file and press <strong>Create PDF</strong>, then download.
          </li>
        </ol>
        <h2>If the PDF is too big</h2>
        <p>
          Run it through the {T("pdf-compressor", "PDF Compressor")} using “Rebuild as images”. For PDFs made from photos this usually
          reduces the size a lot.
        </p>
      </>
    ),
  },
  {
    slug: "reduce-pdf-size",
    title: "How to reduce PDF size",
    description: "What actually makes a PDF smaller, which method to use, and what to do when a PDF won't shrink.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["pdf-compressor", "pdf-split", "image-to-pdf"],
    limitations: [
      "Browser tools can't re-compress the images inside a PDF while keeping its text, which desktop software can sometimes do.",
      "Password-protected PDFs must be unlocked first.",
    ],
    body: (
      <>
        <p>
          A PDF is big for one of three reasons: it contains large images (typical for scans), it has lots of pages, or it carries leftover
          data from editing. Each needs a different fix.
        </p>
        <h2>Choose the right method</h2>
        <ul>
          <li>
            <strong>Text documents</strong> (made in Word or similar): use <em>Lossless clean-up</em> in the{" "}
            {T("pdf-compressor", "PDF Compressor")}. It keeps everything identical. Savings vary and can be small.
          </li>
          <li>
            <strong>Scanned documents and phone photos</strong>: use <em>Rebuild as images</em>. Start with Medium, check that everything is
            readable, and go to Strong only if needed.
          </li>
          <li>
            <strong>Too many pages</strong>: if the form only needs some pages, take them out with {T("pdf-split", "PDF Split")}.
          </li>
        </ul>
        <h2>When nothing helps</h2>
        <p>
          Some PDFs are already as small as they can get. If you made the PDF from photos, rebuild it from smaller images: compress the
          photos first, then use {T("image-to-pdf", "Image to PDF")}.
        </p>
      </>
    ),
  },
  {
    slug: "prepare-documents-for-online-forms",
    title: "How to prepare documents for online forms",
    description: "A checklist for getting photos, signatures and certificates ready before you start an online application.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["image-to-kb", "signature-resizer", "pdf-compressor"],
    limitations: ["Every portal sets its own rules. This checklist is general; the official notification always wins."],
    body: (
      <>
        <p>
          Most rejected uploads fail for simple reasons: wrong format, file too big or too small, or a blurry scan. Preparing everything
          before you open the form saves time and stress, especially when sessions time out.
        </p>
        <h2>Checklist</h2>
        <ol>
          <li>
            <strong>Read the notification.</strong> Note each document&apos;s format (JPG or PDF), minimum and maximum size in KB, and
            dimensions.
          </li>
          <li>
            <strong>Photo:</strong> recent, colour, plain light background, face clearly visible. Prepare it with the{" "}
            {T("image-to-kb", "Exact KB compressor")}.
          </li>
          <li>
            <strong>Signature:</strong> on white paper, as the notice describes. Use the {T("signature-resizer", "Signature Resizer")}.
          </li>
          <li>
            <strong>Certificates:</strong> scan or photograph every page, combine into one PDF if asked, and compress if needed.
          </li>
          <li>
            <strong>Name files clearly</strong>, like photo.jpg and signature.jpg. Some portals require specific names.
          </li>
          <li>
            <strong>Check each file</strong> before uploading: open it, confirm it&apos;s readable, and confirm the size on your device.
          </li>
        </ol>
        <h2>Keep copies</h2>
        <p>
          Save the final files in one folder. Many exams ask for the same photo again at later stages, and some match your live photo
          against the uploaded one.
        </p>
      </>
    ),
  },
  {
    slug: "resize-images-on-mobile",
    title: "How to resize images on mobile",
    description: "Resize and compress photos right on your Android phone or iPhone, without installing an app.",
    published: "2026-12-09",
    updated: "2026-12-09",
    related: ["photo-resizer", "image-to-kb", "image-converter"],
    limitations: [
      "Very large files or long PDFs can be slow on older phones because all processing happens on the device.",
      "Some older iPhones can't create WebP files; JPG and PNG always work.",
    ],
    body: (
      <>
        <p>All tools here run in your phone&apos;s browser, so you don&apos;t need an app. Files stay on your phone.</p>
        <h2>On Android (Chrome)</h2>
        <ol>
          <li>
            Open the tool, for example the {T("photo-resizer", "Photo Resizer")}, and tap <strong>Choose a file</strong>.
          </li>
          <li>Pick from Photos or Files, or take a new picture with the camera.</li>
          <li>
            Set the size, then tap <strong>Download</strong>. The file goes to your Downloads folder.
          </li>
        </ol>
        <h2>On iPhone (Safari)</h2>
        <ol>
          <li>
            Tap <strong>Choose a file</strong>, then Photo Library, Take Photo or Choose File.
          </li>
          <li>
            After processing, tap <strong>Download</strong>. Safari saves it to the Files app, in Downloads.
          </li>
          <li>iPhone photos are often HEIC. When picking from the Photo Library, Safari normally converts them to JPG automatically.</li>
        </ol>
        <h2>Tips</h2>
        <ul>
          <li>Close other heavy apps if a big file is slow.</li>
          <li>Process a few images at a time on older phones.</li>
        </ul>
      </>
    ),
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
