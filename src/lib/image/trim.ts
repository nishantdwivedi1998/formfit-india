import type { Rect } from "@/lib/image/dimensions";

/**
 * Bounding box of "ink" pixels, i.e. anything noticeably darker than paper
 * and not transparent. Returns null if the image looks blank.
 */
export function findContentBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  opts: { threshold?: number; padding?: number } = {},
): Rect | null {
  const threshold = opts.threshold ?? 230; // 0-255 luminance; lighter counts as background
  const padding = opts.padding ?? 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    for (let x = 0; x < width; x++) {
      const i = row + x * 4;
      const a = data[i + 3];
      if (a < 40) continue;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;

  const x = Math.max(0, minX - padding);
  const y = Math.max(0, minY - padding);
  return {
    x,
    y,
    width: Math.min(width, maxX + padding + 1) - x,
    height: Math.min(height, maxY + padding + 1) - y,
  };
}

/**
 * Pushes near-white pixels to pure white and flattens transparency onto white.
 * Useful for scanned or photographed signatures on off-white paper.
 */
export function whitenBackground(data: Uint8ClampedArray, threshold = 200): void {
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    // flatten onto white first
    const r = data[i] * a + 255 * (1 - a);
    const g = data[i + 1] * a + 255 * (1 - a);
    const b = data[i + 2] * a + 255 * (1 - a);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum >= threshold) {
      data[i] = data[i + 1] = data[i + 2] = 255;
    } else {
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
    data[i + 3] = 255;
  }
}
