import { PDFDocument } from "pdf-lib";
import { UserFacingError } from "@/lib/validation/file";

export async function loadPdf(data: ArrayBuffer | Uint8Array): Promise<PDFDocument> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(data, { updateMetadata: false });
  } catch (err) {
    const name = (err as Error)?.name ?? "";
    const message = (err as Error)?.message ?? "";
    if (name === "EncryptedPDFError" || /encrypted/i.test(message)) {
      throw new UserFacingError("This PDF appears to be password-protected. Remove the password first, then try again.");
    }
    throw new UserFacingError("This PDF could not be read. It may be damaged or not a real PDF.");
  }
  // pdf-lib is lenient and will "open" junk as an empty document
  let pages = 0;
  try {
    pages = doc.getPageCount();
  } catch {
    // no usable page tree
  }
  if (pages === 0) throw new UserFacingError("This PDF could not be read. It may be damaged or not a real PDF.");
  return doc;
}

export async function pageCountOf(file: Blob): Promise<number> {
  const doc = await loadPdf(await file.arrayBuffer());
  return doc.getPageCount();
}

export async function mergePdfs(files: (ArrayBuffer | Uint8Array)[], onProgress?: (done: number) => void): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    const src = await loadPdf(files[i]);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
    onProgress?.(i + 1);
  }
  return out.save({ useObjectStreams: true });
}

export async function extractPages(source: PDFDocument, indexes: number[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const pages = await out.copyPages(source, indexes);
  pages.forEach((p) => out.addPage(p));
  return out.save({ useObjectStreams: true });
}

/**
 * Lossless clean-up: copies every page into a fresh document (which drops
 * objects no page uses, such as old revisions) and writes compact object streams.
 */
export async function optimizePdf(data: ArrayBuffer): Promise<Uint8Array> {
  const src = await loadPdf(data);
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, src.getPageIndices());
  pages.forEach((p) => out.addPage(p));
  const title = src.getTitle();
  if (title) out.setTitle(title);
  return out.save({ useObjectStreams: true });
}

export { PDFDocument };
