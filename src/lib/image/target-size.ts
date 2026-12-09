// Finds the best encoding that fits under a byte limit.
// Pure logic: the encoder is passed in, so this runs the same in a worker,
// on the main thread, or in unit tests with a fake encoder.

export interface EncodeResult<B> {
  blob: B;
  size: number;
}

export type Encoder<B> = (quality: number, scale: number) => Promise<EncodeResult<B>>;

export interface SearchOptions {
  /** Aim to be at or under this many bytes. */
  limitBytes: number;
  /** Lossy formats search quality; lossless (PNG) can only shrink dimensions. */
  lossy: boolean;
  /** Lowest quality we're willing to use before shrinking dimensions. */
  minQuality?: number;
  maxQuality?: number;
  allowResize: boolean;
  /** Never go below this fraction of the original dimensions. */
  minScale?: number;
  maxIterations?: number;
  onProgress?: (attempt: number) => void;
  signal?: AbortSignal;
}

export interface SearchResult<B> {
  blob: B;
  size: number;
  quality: number;
  scale: number;
  attempts: number;
  /** true when size <= limitBytes */
  fits: boolean;
}

function checkAbort(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
}

export async function searchForSize<B>(encode: Encoder<B>, opts: SearchOptions): Promise<SearchResult<B>> {
  const minQ = opts.minQuality ?? 0.1;
  const maxQ = opts.maxQuality ?? 0.95;
  const minScale = opts.minScale ?? 0.1;
  const maxIter = opts.maxIterations ?? 8;
  const limit = opts.limitBytes;
  let attempts = 0;

  let best: SearchResult<B> | null = null; // best result that fits
  let smallest: SearchResult<B> | null = null; // smallest seen, used if nothing fits

  const tryEncode = async (q: number, s: number) => {
    checkAbort(opts.signal);
    attempts++;
    opts.onProgress?.(attempts);
    const res = await encode(q, s);
    const entry: SearchResult<B> = { blob: res.blob, size: res.size, quality: q, scale: s, attempts, fits: res.size <= limit };
    if (!smallest || entry.size < smallest.size) smallest = entry;
    return entry;
  };

  // Better = larger scale first, then higher quality.
  const consider = (r: SearchResult<B>) => {
    if (!r.fits) return;
    if (!best || r.scale > best.scale || (r.scale === best.scale && r.quality > best.quality)) best = r;
  };

  // Highest quality at this scale that fits, or null.
  const searchQuality = async (scale: number): Promise<SearchResult<B> | null> => {
    const top = await tryEncode(maxQ, scale);
    consider(top);
    if (top.fits) return top;
    if (!opts.lossy) return null;

    const bottom = await tryEncode(minQ, scale);
    consider(bottom);
    if (!bottom.fits) return null;

    let lo = minQ;
    let hi = maxQ;
    let found = bottom;
    for (let i = 0; i < maxIter && hi - lo > 0.01; i++) {
      const mid = (lo + hi) / 2;
      const r = await tryEncode(mid, scale);
      consider(r);
      if (r.fits) {
        found = r;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return found;
  };

  let found = await searchQuality(1);
  if (found || !opts.allowResize) {
    const result = found ?? smallest!;
    return { ...result, attempts };
  }

  // Shrink dimensions. File size scales roughly with pixel count, so estimate
  // the scale from the ratio of sizes, then binary-search between bounds.
  let lowScale = minScale;
  let highScale = 1;
  const reference = smallest!;
  let guess = Math.max(minScale, Math.min(0.95, Math.sqrt(limit / reference.size) * 0.95));
  for (let round = 0; round < 6; round++) {
    found = await searchQuality(guess);
    if (found) {
      lowScale = guess;
      // close enough to the upper bound, stop refining
      if (highScale - lowScale < 0.03) break;
    } else {
      highScale = guess;
      if (guess <= minScale + 1e-9) break;
    }
    guess = best ? (lowScale + highScale) / 2 : Math.max(minScale, guess * 0.75);
  }

  const result = best ?? smallest!;
  return { ...result, attempts };
}
