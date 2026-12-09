import { describe, expect, it } from "vitest";
import { centerCropRect, containRect, resolveSize, scaleSize } from "@/lib/image/dimensions";
import { searchForSize, type Encoder } from "@/lib/image/target-size";
import { findContentBounds, whitenBackground } from "@/lib/image/trim";

describe("resolveSize", () => {
  const src = { width: 1600, height: 1200 };
  it("derives the missing side from the aspect ratio", () => {
    expect(resolveSize(src, { width: 400, keepAspect: true })).toEqual({ width: 400, height: 300 });
    expect(resolveSize(src, { height: 600, keepAspect: true })).toEqual({ width: 800, height: 600 });
  });
  it("fits inside the box when both sides are given", () => {
    expect(resolveSize(src, { width: 200, height: 230, keepAspect: true })).toEqual({ width: 200, height: 150 });
  });
  it("uses exact sizes when the aspect lock is off", () => {
    expect(resolveSize(src, { width: 200, height: 230, keepAspect: false })).toEqual({ width: 200, height: 230 });
  });
  it("scales by percentage", () => {
    expect(scaleSize(src, 25)).toEqual({ width: 400, height: 300 });
  });
});

describe("crop and fit helpers", () => {
  it("centre-crops to a ratio", () => {
    expect(centerCropRect({ width: 1600, height: 1200 }, 1)).toEqual({ x: 200, y: 0, width: 1200, height: 1200 });
  });
  it("contains without overflow", () => {
    const r = containRect({ width: 100, height: 50 }, { width: 200, height: 200 });
    expect(r).toEqual({ x: 0, y: 50, width: 200, height: 100 });
  });
});

// Fake encoder: size grows with quality and with pixel count, like real JPEG.
const fakeEncoder =
  (baseBytes: number): Encoder<number> =>
  async (q, s) => {
    const size = Math.round(baseBytes * (0.08 + q) * s * s);
    return { blob: size, size };
  };

describe("searchForSize", () => {
  it("finds the highest quality under the limit", async () => {
    const r = await searchForSize(fakeEncoder(100_000), { limitBytes: 50_000, lossy: true, minQuality: 0.05, allowResize: false });
    expect(r.fits).toBe(true);
    expect(r.size).toBeLessThanOrEqual(50_000);
    expect(r.size).toBeGreaterThan(47_000);
    expect(r.attempts).toBeLessThanOrEqual(12);
  });
  it("returns the top quality when it already fits", async () => {
    const r = await searchForSize(fakeEncoder(10_000), { limitBytes: 50_000, lossy: true, allowResize: false });
    expect(r.quality).toBe(0.95);
    expect(r.attempts).toBe(1);
  });
  it("reports failure honestly when resizing is off", async () => {
    const r = await searchForSize(fakeEncoder(10_000_000), { limitBytes: 50_000, lossy: true, minQuality: 0.3, allowResize: false });
    expect(r.fits).toBe(false);
    expect(r.size).toBeGreaterThan(50_000);
  });
  it("shrinks dimensions when allowed", async () => {
    const r = await searchForSize(fakeEncoder(1_000_000), { limitBytes: 50_000, lossy: true, minQuality: 0.4, allowResize: true });
    expect(r.fits).toBe(true);
    expect(r.scale).toBeLessThan(1);
    expect(r.size).toBeLessThanOrEqual(50_000);
  });
  it("handles lossless formats by scaling only", async () => {
    const r = await searchForSize(fakeEncoder(400_000), { limitBytes: 50_000, lossy: false, allowResize: true });
    expect(r.fits).toBe(true);
    expect(r.quality).toBe(0.95);
  });
  it("can be cancelled", async () => {
    const c = new AbortController();
    c.abort();
    await expect(searchForSize(fakeEncoder(1000), { limitBytes: 10, lossy: true, allowResize: true, signal: c.signal })).rejects.toThrow();
  });
});

describe("signature helpers", () => {
  it("finds the ink bounding box", () => {
    const w = 20,
      h = 10;
    const data = new Uint8ClampedArray(w * h * 4).fill(255);
    for (const [x, y] of [
      [5, 3],
      [12, 6],
    ]) {
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 0;
    }
    expect(findContentBounds(data, w, h)).toEqual({ x: 5, y: 3, width: 8, height: 4 });
    expect(findContentBounds(new Uint8ClampedArray(w * h * 4).fill(255), w, h)).toBeNull();
  });
  it("whitens light paper but keeps ink", () => {
    const px = new Uint8ClampedArray([230, 225, 215, 255, 20, 20, 60, 255]);
    whitenBackground(px, 200);
    expect(Array.from(px.slice(0, 4))).toEqual([255, 255, 255, 255]);
    expect(Array.from(px.slice(4, 8))).toEqual([20, 20, 60, 255]);
  });
});
