// Generates the PDF fixtures used by the tests: node tests/fixtures/make-pdfs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const dir = new URL(".", import.meta.url);

async function textPdf(pages, label) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawText(label + " - page " + i, { x: 72, y: 760, size: 24, font, color: rgb(0.1, 0.2, 0.6) });
    page.drawText("FormFit India test document.", { x: 72, y: 720, size: 12, font });
  }
  return doc.save();
}

async function scannedPdf() {
  const doc = await PDFDocument.create();
  const jpg = await doc.embedJpg(readFileSync(new URL("photo.jpg", dir)));
  for (let i = 0; i < 2; i++) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawImage(jpg, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  return doc.save();
}

writeFileSync(new URL("three-pages.pdf", dir), await textPdf(3, "Alpha"));
writeFileSync(new URL("two-pages.pdf", dir), await textPdf(2, "Beta"));
writeFileSync(new URL("scanned.pdf", dir), await scannedPdf());
console.log("PDF fixtures written");
