import { PDFDocument } from "pdf-lib";
import { openPdf, releaseCanvas, renderPage } from "@/lib/pdf/pdfjs";
import { canvasToBlob } from "@/lib/image/draw";

export interface RasterOptions {
  dpi: number;
  quality: number;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

/**
 * Rebuilds the PDF with each page as a JPEG image. Works well for scans and
 * photos, but text stops being selectable, so it's only used when asked for.
 */
export async function rasterizePdf(data: ArrayBuffer, opts: RasterOptions): Promise<Uint8Array> {
  const { doc: src, close } = await openPdf(data);
  const out = await PDFDocument.create();
  try {
    for (let n = 1; n <= src.numPages; n++) {
      if (opts.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      const { canvas, widthPt, heightPt } = await renderPage(src, n, opts.dpi);
      const jpg = await canvasToBlob(canvas, "image/jpeg", opts.quality);
      releaseCanvas(canvas);
      const img = await out.embedJpg(await jpg.arrayBuffer());
      const page = out.addPage([widthPt, heightPt]);
      page.drawImage(img, { x: 0, y: 0, width: widthPt, height: heightPt });
      opts.onProgress?.(n, src.numPages);
    }
  } finally {
    await close();
  }
  return out.save({ useObjectStreams: true });
}
