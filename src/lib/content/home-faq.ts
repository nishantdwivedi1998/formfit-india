import type { FaqEntry } from "@/lib/seo/json-ld";

export const homeFaq: FaqEntry[] = [
  {
    q: "Which file types are supported?",
    a: "Image tools accept JPG/JPEG, PNG and WebP. PDF tools accept standard PDF files. Files are checked by their actual content, not just the extension, so a renamed file will be rejected with a clear message.",
  },
  {
    q: "Is there a file-size limit?",
    a: "Images can be up to 25 MB each and PDFs up to 100 MB each. Everything runs on your device, so very large files can be slow on older phones. You can process up to 30 images or 20 PDFs at once.",
  },
  {
    q: "Will compression reduce image quality?",
    a: "Lossy formats like JPG and WebP trade some detail for a smaller file. You always see a preview and the real output size before you download, and the original file on your device is never changed.",
  },
  {
    q: "Can it make a photo exactly 50 KB?",
    a: "The Exact KB tool searches for the highest quality that stays under your maximum size, so the result is usually a little below the limit rather than exactly on it. If a limit can't be reached at the current dimensions, the tool tells you and can reduce the dimensions as well. The size shown is the real size of the file you download.",
  },
  {
    q: "Are my files uploaded anywhere?",
    a: "No. All tools on this site process files inside your browser using JavaScript. Files are not sent to a server and are cleared from memory when you reset the tool or close the page.",
  },
  {
    q: "Why didn't my PDF get smaller?",
    a: "Many PDFs are already compressed. Lossless optimisation can only remove unused data. For scanned PDFs, the optional image mode rebuilds each page as a lower-resolution image, which usually helps a lot but makes text unselectable. If the output isn't smaller, the tool says so and you can keep your original.",
  },
  {
    q: "Does it work on mobile phones?",
    a: "Yes. The tools are designed for phone screens and work in current versions of Chrome, Safari, Edge and Firefox. On older phones, keep PDFs small and process images a few at a time.",
  },
];
