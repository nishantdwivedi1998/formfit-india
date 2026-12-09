import { canvasToBlob, drawImageTo, type DrawOptions } from "@/lib/image/draw";
import { searchForSize, type SearchResult } from "@/lib/image/target-size";
import { assertEncodedAs, formatInfo, type OutputFormat } from "@/lib/image/formats";
import type { Size } from "@/lib/image/dimensions";

export interface RenderJob {
  draw: DrawOptions;
  format: OutputFormat;
  quality: number;
}

export interface TargetJob {
  draw: DrawOptions;
  format: OutputFormat;
  limitBytes: number;
  minQuality: number;
  allowResize: boolean;
}

export interface TargetOutcome {
  blob: Blob;
  size: number;
  quality: number;
  dimensions: Size;
  attempts: number;
  fits: boolean;
}

export async function renderImage(source: ImageBitmap, job: RenderJob): Promise<Blob> {
  const canvas = drawImageTo(source, job.draw);
  const info = formatInfo(job.format);
  const blob = await canvasToBlob(canvas, info.mime, info.lossy ? job.quality : undefined);
  assertEncodedAs(blob, job.format);
  return blob;
}

export async function compressToTarget(
  source: ImageBitmap,
  job: TargetJob,
  hooks: { onProgress?: (attempt: number) => void; signal?: AbortSignal } = {},
): Promise<TargetOutcome> {
  const info = formatInfo(job.format);
  const base = job.draw.size;
  const sizeAt = (scale: number): Size => ({
    width: Math.max(1, Math.round(base.width * scale)),
    height: Math.max(1, Math.round(base.height * scale)),
  });

  // Re-drawing at the same scale is wasted work, so cache the last canvas.
  let cached: { scale: number; canvas: ReturnType<typeof drawImageTo> } | null = null;
  const result: SearchResult<Blob> = await searchForSize<Blob>(
    async (quality, scale) => {
      if (!cached || cached.scale !== scale) cached = { scale, canvas: drawImageTo(source, { ...job.draw, size: sizeAt(scale) }) };
      const blob = await canvasToBlob(cached.canvas, info.mime, info.lossy ? quality : undefined);
      assertEncodedAs(blob, job.format);
      return { blob, size: blob.size };
    },
    {
      limitBytes: job.limitBytes,
      lossy: info.lossy,
      minQuality: job.minQuality,
      allowResize: job.allowResize,
      minScale: Math.min(1, 32 / Math.min(base.width, base.height)),
      onProgress: hooks.onProgress,
      signal: hooks.signal,
    },
  );
  return {
    blob: result.blob,
    size: result.size,
    quality: result.quality,
    dimensions: sizeAt(result.scale),
    attempts: result.attempts,
    fits: result.fits,
  };
}
