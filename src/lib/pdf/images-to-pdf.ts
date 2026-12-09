import { PDFDocument, clip, endPath, popGraphicsState, pushGraphicsState, rectangle } from "pdf-lib";
import { decodeImage } from "@/lib/image/decode";
import { canvasToBlob, drawImageTo } from "@/lib/image/draw";
import { MARGIN_PT, pageSizeFor, placeImage, type PdfLayout } from "@/lib/pdf/layout";

// Images are embedded at up to ~300 DPI for A4, which keeps files reasonable.
const MAX_EMBED_PX = 3508;

export interface PdfImageInput {
  file: File;
  rotation: 0 | 90 | 180 | 270;
}

export async function imagesToPdf(
  images: PdfImageInput[],
  layout: PdfLayout,
  opts: { title?: string; onProgress?: (done: number) => void; signal?: AbortSignal } = {},
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);
  for (let i = 0; i < images.length; i++) {
    if (opts.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    const { file, rotation } = images[i];
    // One image at a time: decode, downscale, encode, then release.
    const decoded = await decodeImage(file, false);
    try {
      const swapped = rotation === 90 || rotation === 270;
      const rotated = swapped ? { width: decoded.height, height: decoded.width } : { width: decoded.width, height: decoded.height };
      const page = pageSizeFor(rotated, layout);
      const place = placeImage(rotated, page, layout);
      // pixels needed for ~300 DPI at the placed size, capped
      const wantScale = Math.min(1, MAX_EMBED_PX / Math.max(rotated.width, rotated.height), ((place.width / 72) * 300) / rotated.width);
      const px = { width: Math.max(1, Math.round(rotated.width * wantScale)), height: Math.max(1, Math.round(rotated.height * wantScale)) };
      const canvas = drawImageTo(decoded.source, { size: px, rotate: rotation, background: "#ffffff" });
      const jpg = await canvasToBlob(canvas, "image/jpeg", 0.9);
      if ("width" in canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      const embedded = await doc.embedJpg(await jpg.arrayBuffer());
      const p = doc.addPage([page.width, page.height]);
      // pdf-lib's origin is bottom-left; clip so "fill" doesn't spill past margins
      const m = layout.pageSize === "original" ? 0 : MARGIN_PT[layout.margin];
      if (layout.fit === "fill") {
        p.pushOperators(pushGraphicsState(), rectangle(m, m, page.width - 2 * m, page.height - 2 * m), clip(), endPath());
        p.drawImage(embedded, { x: place.x, y: page.height - place.y - place.height, width: place.width, height: place.height });
        p.pushOperators(popGraphicsState());
      } else {
        p.drawImage(embedded, { x: place.x, y: page.height - place.y - place.height, width: place.width, height: place.height });
      }
    } finally {
      decoded.source.close();
    }
    opts.onProgress?.(i + 1);
  }
  return doc.save({ useObjectStreams: true });
}
