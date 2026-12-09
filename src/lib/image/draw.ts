import type { Rect, Size } from "@/lib/image/dimensions";

export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface DrawOptions {
  /** Output size in px. */
  size: Size;
  /** Region of the source to use (defaults to whole image). */
  crop?: Rect | null;
  /** Fill colour behind the image, or null to keep transparency. */
  background?: string | null;
  /** "stretch" fills the output exactly; "contain" letterboxes with the background. */
  fit?: "stretch" | "contain";
  /** Clockwise rotation in degrees (multiples of 90). */
  rotate?: 0 | 90 | 180 | 270;
}

export function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof document === "undefined") return new OffscreenCanvas(width, height);
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c;
}

export function get2d(canvas: AnyCanvas): Ctx2D {
  const ctx = canvas.getContext("2d") as Ctx2D | null;
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  return ctx;
}

/**
 * Downscaling in one big step looks jagged, so halve repeatedly until we're
 * within 2x of the target, then do the final draw.
 */
function stepDown(
  source: CanvasImageSource,
  sw: number,
  sh: number,
  tw: number,
  th: number,
  crop: Rect,
): { src: CanvasImageSource; rect: Rect } {
  let src: CanvasImageSource = source;
  let rect = crop;
  let w = sw;
  let h = sh;
  while (w / 2 > tw && h / 2 > th) {
    w = Math.max(tw, Math.floor(w / 2));
    h = Math.max(th, Math.floor(h / 2));
    const c = createCanvas(w, h);
    const ctx = get2d(c);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, rect.x, rect.y, rect.width, rect.height, 0, 0, w, h);
    src = c;
    rect = { x: 0, y: 0, width: w, height: h };
  }
  return { src, rect };
}

export function drawImageTo(source: CanvasImageSource & { width: number; height: number }, opts: DrawOptions): AnyCanvas {
  const rotate = opts.rotate ?? 0;
  const crop = opts.crop ?? { x: 0, y: 0, width: source.width, height: source.height };
  const out = { width: Math.max(1, Math.round(opts.size.width)), height: Math.max(1, Math.round(opts.size.height)) };
  const canvas = createCanvas(out.width, out.height);
  const ctx = get2d(canvas);

  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, out.width, out.height);
  }

  // Size of the (rotated) image inside the output
  const swapped = rotate === 90 || rotate === 270;
  const content = swapped ? { width: crop.height, height: crop.width } : { width: crop.width, height: crop.height };
  let dest: Rect = { x: 0, y: 0, width: out.width, height: out.height };
  if (opts.fit === "contain") {
    const s = Math.min(out.width / content.width, out.height / content.height);
    dest = {
      width: content.width * s,
      height: content.height * s,
      x: (out.width - content.width * s) / 2,
      y: (out.height - content.height * s) / 2,
    };
  }
  const drawW = swapped ? dest.height : dest.width;
  const drawH = swapped ? dest.width : dest.height;

  const { src, rect } = stepDown(source, crop.width, crop.height, Math.ceil(drawW), Math.ceil(drawH), crop);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.translate(dest.x + dest.width / 2, dest.y + dest.height / 2);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.drawImage(src, rect.x, rect.y, rect.width, rect.height, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
  return canvas;
}

export async function canvasToBlob(canvas: AnyCanvas, mime: string, quality?: number): Promise<Blob> {
  let blob: Blob | null;
  if ("convertToBlob" in canvas) {
    blob = await canvas.convertToBlob({ type: mime, quality });
  } else {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));
  }
  if (!blob) throw new Error("Encoding failed");
  return blob;
}
