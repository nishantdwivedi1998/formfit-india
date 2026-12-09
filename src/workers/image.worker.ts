/// <reference lib="webworker" />
// Runs the heavier image jobs off the main thread so the page stays responsive.
import { compressToTarget, renderImage, type RenderJob, type TargetJob } from "@/lib/image/pipeline";
import { toUserMessage } from "@/lib/validation/file";

type Request =
  | { id: number; type: "render"; bitmap: ImageBitmap; job: RenderJob }
  | { id: number; type: "target"; bitmap: ImageBitmap; job: TargetJob };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (event: MessageEvent<Request>) => {
  const msg = event.data;
  try {
    if (msg.type === "render") {
      const blob = await renderImage(msg.bitmap, msg.job);
      ctx.postMessage({ id: msg.id, ok: true, blob });
    } else {
      const outcome = await compressToTarget(msg.bitmap, msg.job, {
        onProgress: (attempt) => ctx.postMessage({ id: msg.id, progress: attempt }),
      });
      ctx.postMessage({ id: msg.id, ok: true, outcome });
    }
  } catch (err) {
    ctx.postMessage({ id: msg.id, ok: false, error: toUserMessage(err) });
  } finally {
    msg.bitmap.close();
  }
};
