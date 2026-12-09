import { compressToTarget, renderImage, type RenderJob, type TargetJob, type TargetOutcome } from "@/lib/image/pipeline";
import { UserFacingError } from "@/lib/validation/file";

type Pending = {
  resolve: (value: unknown) => void;
  reject: (err: unknown) => void;
  onProgress?: (n: number) => void;
};

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();

function workerSupported(): boolean {
  return (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    "convertToBlob" in OffscreenCanvas.prototype
  );
}

function failAll(err: unknown) {
  for (const p of pending.values()) p.reject(err);
  pending.clear();
}

function getWorker(): Worker | null {
  if (!workerSupported()) return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL("../../workers/image.worker.ts", import.meta.url), { type: "module" });
  } catch {
    return null;
  }
  worker.onmessage = (event: MessageEvent) => {
    const data = event.data as { id: number; ok?: boolean; progress?: number; error?: string; blob?: Blob; outcome?: TargetOutcome };
    const p = pending.get(data.id);
    if (!p) return;
    if (data.progress !== undefined) {
      p.onProgress?.(data.progress);
      return;
    }
    pending.delete(data.id);
    if (data.ok) p.resolve(data.outcome ?? data.blob);
    else p.reject(new UserFacingError(data.error ?? "Processing failed."));
  };
  worker.onerror = () => {
    failAll(new UserFacingError("Processing failed in the background worker. Please try again."));
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function cancelWorker() {
  worker?.terminate();
  worker = null;
  failAll(new DOMException("Cancelled", "AbortError"));
}

function send<T>(type: "render" | "target", bitmap: ImageBitmap, job: RenderJob | TargetJob, opts: { onProgress?: (n: number) => void; signal?: AbortSignal }) {
  const w = getWorker()!;
  return new Promise<T>((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve: resolve as (v: unknown) => void, reject, onProgress: opts.onProgress });
    opts.signal?.addEventListener("abort", () => pending.has(id) && cancelWorker(), { once: true });
    w.postMessage({ id, type, bitmap, job }, [bitmap]);
  });
}

/** Encode once with fixed settings. Uses a worker when the browser supports it. */
export async function runRender(source: ImageBitmap, job: RenderJob, signal?: AbortSignal): Promise<Blob> {
  if (getWorker()) {
    // transfer a copy so the caller keeps its bitmap
    const copy = await createImageBitmap(source);
    return send<Blob>("render", copy, job, { signal });
  }
  return renderImage(source, job);
}

/** Search for the best result under a size limit. */
export async function runTarget(
  source: ImageBitmap,
  job: TargetJob,
  opts: { onProgress?: (n: number) => void; signal?: AbortSignal } = {},
): Promise<TargetOutcome> {
  if (getWorker()) {
    const copy = await createImageBitmap(source);
    return send<TargetOutcome>("target", copy, job, opts);
  }
  return compressToTarget(source, job, opts);
}
