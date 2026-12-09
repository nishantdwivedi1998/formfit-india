import { LIMITS, UserFacingError } from "@/lib/validation/file";
import { createCanvas, get2d } from "@/lib/image/draw";

export interface DecodedImage {
  source: ImageBitmap;
  width: number;
  height: number;
  hasAlpha: boolean;
}

async function decodeViaImgElement(file: Blob): Promise<ImageBitmap> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return await createImageBitmap(img);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Checks a downscaled copy for any pixel that isn't fully opaque. */
function detectAlpha(bitmap: ImageBitmap): boolean {
  const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = createCanvas(w, h);
  const ctx = get2d(canvas);
  ctx.drawImage(bitmap, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

export async function decodeImage(file: Blob, mayHaveAlpha: boolean): Promise<DecodedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    try {
      bitmap = await decodeViaImgElement(file);
    } catch {
      throw new UserFacingError("The image could not be decoded. It may be damaged or in an unsupported variant.");
    }
  }
  if (bitmap.width * bitmap.height > LIMITS.maxImagePixels) {
    const mp = Math.round((bitmap.width * bitmap.height) / 1e6);
    bitmap.close();
    throw new UserFacingError("This image is " + mp + " megapixels, which is more than this device can safely process (limit 50 MP).");
  }
  return { source: bitmap, width: bitmap.width, height: bitmap.height, hasAlpha: mayHaveAlpha ? detectAlpha(bitmap) : false };
}
