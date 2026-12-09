import type { PDFDocumentProxy } from "pdfjs-dist";
import { UserFacingError } from "@/lib/validation/file";
import { createCanvas, get2d } from "@/lib/image/draw";

const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/pdfjs/";

let lib: Promise<typeof import("pdfjs-dist")> | null = null;

function pdfjs() {
  if (!lib) {
    lib = import("pdfjs-dist").then((m) => {
      m.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.mjs";
      return m;
    });
  }
  return lib;
}

export interface OpenedPdf {
  doc: PDFDocumentProxy;
  close: () => Promise<void>;
}

export async function openPdf(data: ArrayBuffer): Promise<OpenedPdf> {
  const { getDocument } = await pdfjs();
  const task = getDocument({
    data: new Uint8Array(data),
    cMapUrl: base + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: base + "standard_fonts/",
    wasmUrl: base + "wasm/",
  });
  try {
    const doc = await task.promise;
    return { doc, close: () => task.destroy() };
  } catch (err) {
    await task.destroy().catch(() => undefined);
    if ((err as Error)?.name === "PasswordException") {
      throw new UserFacingError("This PDF appears to be password-protected. Remove the password first, then try again.");
    }
    throw new UserFacingError("This PDF could not be read. It may be damaged or not a real PDF.");
  }
}

/** Renders one page (1-based) to a canvas at the given DPI. */
export async function renderPage(doc: PDFDocumentProxy, pageNumber: number, dpi: number, background = "#ffffff") {
  const page = await doc.getPage(pageNumber);
  try {
    const viewport = page.getViewport({ scale: dpi / 72 });
    const width = Math.max(1, Math.floor(viewport.width));
    const height = Math.max(1, Math.floor(viewport.height));
    if (width * height > 40_000_000) {
      throw new UserFacingError("Page " + pageNumber + " is too large to render at this resolution. Choose a lower DPI.");
    }
    const canvas = createCanvas(width, height) as HTMLCanvasElement;
    const ctx = get2d(canvas) as CanvasRenderingContext2D;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const size = page.getViewport({ scale: 1 });
    return { canvas, widthPt: size.width, heightPt: size.height };
  } finally {
    page.cleanup();
  }
}

/** Frees canvas memory right away (Safari keeps it otherwise). */
export function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0;
  canvas.height = 0;
}
