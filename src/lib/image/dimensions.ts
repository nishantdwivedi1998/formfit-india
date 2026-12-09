export interface Size {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const clampPx = (n: number) => Math.max(1, Math.round(n));

/**
 * Works out output dimensions. With keepAspect on, a missing side is derived from
 * the other; if both are given the image is fitted inside the box (no distortion).
 */
export function resolveSize(src: Size, opts: { width?: number | null; height?: number | null; keepAspect: boolean }): Size {
  const w = opts.width && opts.width > 0 ? opts.width : null;
  const h = opts.height && opts.height > 0 ? opts.height : null;
  const ratio = src.width / src.height;

  if (!w && !h) return { width: src.width, height: src.height };
  if (!opts.keepAspect) return { width: clampPx(w ?? src.width), height: clampPx(h ?? src.height) };
  if (w && !h) return { width: clampPx(w), height: clampPx(w / ratio) };
  if (h && !w) return { width: clampPx(h * ratio), height: clampPx(h) };
  // both given: fit inside
  const scale = Math.min(w! / src.width, h! / src.height);
  return { width: clampPx(src.width * scale), height: clampPx(src.height * scale) };
}

export function scaleSize(src: Size, percent: number): Size {
  const f = percent / 100;
  return { width: clampPx(src.width * f), height: clampPx(src.height * f) };
}

/** Largest centred rectangle with the given width:height ratio. */
export function centerCropRect(src: Size, ratio: number): Rect {
  const srcRatio = src.width / src.height;
  if (Math.abs(srcRatio - ratio) < 1e-6) return { x: 0, y: 0, width: src.width, height: src.height };
  if (srcRatio > ratio) {
    const width = Math.round(src.height * ratio);
    return { x: Math.round((src.width - width) / 2), y: 0, width, height: src.height };
  }
  const height = Math.round(src.width / ratio);
  return { x: 0, y: Math.round((src.height - height) / 2), width: src.width, height };
}

/** Position of an image drawn with "contain" inside a box. */
export function containRect(src: Size, box: Size): Rect {
  const scale = Math.min(box.width / src.width, box.height / src.height);
  const width = src.width * scale;
  const height = src.height * scale;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

/** Position of an image drawn with "cover" inside a box (may overflow and be clipped). */
export function coverRect(src: Size, box: Size): Rect {
  const scale = Math.max(box.width / src.width, box.height / src.height);
  const width = src.width * scale;
  const height = src.height * scale;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

export const aspectPresets = [
  { id: "original", label: "Original", ratio: null },
  { id: "square", label: "Square 1:1", ratio: 1 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "3:4", label: "3:4 (portrait)", ratio: 3 / 4 },
] as const;
