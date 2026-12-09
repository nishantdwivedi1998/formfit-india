"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, RotateCcw, Scissors, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  DownloadButton,
  ErrorState,
  Field,
  FileFacts,
  ImagePreview,
  Notice,
  Panel,
  ProcessingStatus,
  ToggleGroup,
} from "@/components/tools/parts";
import { CropSelector } from "@/components/tools/crop-selector";
import { useImageInput } from "@/hooks/use-image-input";
import { usePresetParams } from "@/hooks/use-preset-params";
import { renderImage } from "@/lib/image/pipeline";
import { runRender, runTarget } from "@/lib/image/run";
import { drawImageTo, get2d } from "@/lib/image/draw";
import { findContentBounds, whitenBackground } from "@/lib/image/trim";
import { resolveSize, type Rect } from "@/lib/image/dimensions";
import { formatInfo } from "@/lib/image/formats";
import { IMAGE_KINDS, kindLabel, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "signature-resizer";
// Work on at most this many pixels on the long side; signatures don't need more.
const WORK_MAX = 2000;

export function SignatureResizerTool() {
  const { image, error, loading, load, reset } = useImageInput(SLUG);
  const [preview, setPreview] = useState<Blob | null>(null);
  const [crop, setCrop] = useState<Rect | null>(null);
  const [clean, setClean] = useState(true);
  const [threshold, setThreshold] = useState(200);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [targetKb, setTargetKb] = useState("");
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [output, setOutput] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const presetLabel = usePresetParams((p) => {
    if (p.width) setWidth(String(p.width));
    if (p.height) setHeight(String(p.height));
    if (p.maxKb) setTargetKb(String(p.maxKb));
  });

  useEffect(() => {
    if (!image) return;
    setCrop({ x: 0, y: 0, width: image.width, height: image.height });
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    renderImage(image.source, {
      draw: { size: { width: image.width * scale, height: image.height * scale } },
      format: "png",
      quality: 1,
    })
      .then(setPreview)
      .catch(() => setPreview(null));
  }, [image]);

  function autoTrim() {
    if (!image || !crop) return;
    const scale = Math.min(1, 1000 / Math.max(crop.width, crop.height));
    const w = Math.max(1, Math.round(crop.width * scale));
    const h = Math.max(1, Math.round(crop.height * scale));
    const canvas = drawImageTo(image.source, { size: { width: w, height: h }, crop });
    const data = get2d(canvas).getImageData(0, 0, w, h).data;
    const bounds = findContentBounds(data, w, h, { threshold: Math.min(threshold + 20, 245), padding: 4 });
    if (!bounds) {
      setNote("No signature strokes were found. Try lowering the background threshold.");
      return;
    }
    setNote(null);
    setCrop({
      x: Math.round(crop.x + bounds.x / scale),
      y: Math.round(crop.y + bounds.y / scale),
      width: Math.max(1, Math.round(bounds.width / scale)),
      height: Math.max(1, Math.round(bounds.height / scale)),
    });
  }

  /** Cropped (and optionally cleaned) working copy at a sensible resolution. */
  async function prepareSource(): Promise<ImageBitmap> {
    const c = crop!;
    const scale = Math.min(1, WORK_MAX / Math.max(c.width, c.height));
    const w = Math.max(1, Math.round(c.width * scale));
    const h = Math.max(1, Math.round(c.height * scale));
    const canvas = drawImageTo(image!.source, { size: { width: w, height: h }, crop: c, background: "#ffffff" });
    if (clean) {
      const ctx = get2d(canvas);
      const pixels = ctx.getImageData(0, 0, w, h);
      whitenBackground(pixels.data, threshold);
      ctx.putImageData(pixels, 0, 0);
    }
    return createImageBitmap(canvas);
  }

  async function generate() {
    if (!image || !crop) return;
    setJobError(null);
    setOutput(null);
    const kb = Number(targetKb);
    if (targetKb && !(kb > 0)) {
      setJobError("Enter a size in KB greater than zero, or leave it empty.");
      return;
    }
    controller.current = new AbortController();
    setBusy(true);
    track(SLUG, "processing_started");
    let work: ImageBitmap | null = null;
    try {
      work = await prepareSource();
      const box = Number(width) > 0 && Number(height) > 0;
      const size = box
        ? { width: Math.round(Number(width)), height: Math.round(Number(height)) }
        : resolveSize(work, { width: Number(width) || null, height: Number(height) || null, keepAspect: true });
      const draw = { size, background: "#ffffff", fit: box ? ("contain" as const) : ("stretch" as const) };
      if (kb > 0) {
        const outcome = await runTarget(
          work,
          { draw, format, limitBytes: Math.floor(kb * 1024), minQuality: 0.3, allowResize: !box },
          { signal: controller.current.signal },
        );
        if (outcome.size > kb * 1024) {
          setJobError(
            "The target size could not be reached. The smallest result was " +
              formatBytes(outcome.size) +
              ". Try smaller dimensions or JPG.",
          );
          track(SLUG, "processing_failed");
          return;
        }
        setOutput({ blob: outcome.blob, ...outcome.dimensions });
      } else {
        const blob = await runRender(work, { draw, format, quality: 0.92 }, controller.current.signal);
        setOutput({ blob, ...size });
      }
      track(SLUG, "processing_completed");
    } catch (err) {
      setJobError(toUserMessage(err));
      track(SLUG, "processing_failed");
    } finally {
      work?.close();
      setBusy(false);
      controller.current = null;
    }
  }

  function startOver() {
    controller.current?.abort();
    reset();
    setPreview(null);
    setOutput(null);
    setCrop(null);
    setJobError(null);
    setNote(null);
  }

  const presetBanner = presetLabel ? (
    <Notice tone="info">
      Settings loaded from preset: <strong>{presetLabel}</strong>. Requirements can change, so check the official notification too.
    </Notice>
  ) : null;

  if (!image) {
    return (
      <div className="space-y-3">
        {presetBanner}
        <Dropzone accept={IMAGE_KINDS} onFiles={load} disabled={loading} hint="Photo or scan of your signature: JPG, PNG or WebP" />
        {loading && <ProcessingStatus label="Reading image…" />}
        {error && <ErrorState message={error} />}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {presetBanner}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel title="1. Crop">
          <div className="space-y-4">
            <FileFacts
              name={image.file.name}
              size={image.file.size}
              width={image.width}
              height={image.height}
              type={kindLabel(image.kind)}
            />
            {preview && crop ? (
              <CropSelector preview={preview} source={image} value={crop} onChange={setCrop} />
            ) : (
              <ProcessingStatus label="Preparing preview…" />
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={autoTrim}>
                <Scissors aria-hidden /> Trim whitespace
              </Button>
              <Button variant="outline" onClick={() => setCrop({ x: 0, y: 0, width: image.width, height: image.height })}>
                <Crop aria-hidden /> Reset crop
              </Button>
            </div>
            {note && <Notice tone="warning">{note}</Notice>}
          </div>
        </Panel>

        <Panel title="2. Size and output">
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              generate();
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Switch id="sig-clean" checked={clean} onCheckedChange={setClean} />
                <Label htmlFor="sig-clean">Clean white background</Label>
              </div>
              {clean && (
                <Field
                  label={"Background threshold: " + threshold}
                  hint="Lower it if faint strokes disappear. Raise it if grey paper remains."
                >
                  <Slider
                    aria-label="Background threshold"
                    min={120}
                    max={245}
                    step={1}
                    value={[threshold]}
                    onValueChange={(v) => setThreshold(v[0])}
                  />
                </Field>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Width (px)" htmlFor="sig-w">
                <Input
                  id="sig-w"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder="e.g. 140"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                />
              </Field>
              <Field label="Height (px)" htmlFor="sig-h">
                <Input
                  id="sig-h"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder="e.g. 60"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </Field>
            </div>
            <p className="-mt-2 text-xs text-muted-foreground">
              With both set, the signature is centred on white at exactly that size without stretching.
            </p>

            <Field label="Maximum size in KB (optional)" htmlFor="sig-kb">
              <Input
                id="sig-kb"
                type="number"
                inputMode="decimal"
                min={1}
                step="any"
                placeholder="e.g. 20"
                value={targetKb}
                onChange={(e) => setTargetKb(e.target.value)}
              />
            </Field>

            <Field label="Format">
              <ToggleGroup
                label="Format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "jpeg", label: "JPG" },
                  { value: "png", label: "PNG" },
                ]}
              />
            </Field>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" disabled={busy}>
                Create signature file
              </Button>
              {busy ? (
                <Button variant="outline" size="lg" onClick={() => controller.current?.abort()}>
                  <X aria-hidden /> Cancel
                </Button>
              ) : (
                <Button variant="outline" size="lg" onClick={startOver}>
                  <RotateCcw aria-hidden /> Start again
                </Button>
              )}
            </div>

            {busy && <ProcessingStatus label="Processing signature…" />}
            {jobError && <ErrorState message={jobError} />}
            {output && !busy && (
              <div className="space-y-3">
                <ImagePreview blob={output.blob} alt="Processed signature" className="min-h-24" />
                <p className="text-sm" data-testid="signature-result">
                  {output.width} × {output.height} px · <strong>{formatBytes(output.blob.size)}</strong>
                </p>
                <DownloadButton
                  blob={output.blob}
                  filename={stripExtension(image.file.name) + "-signature" + formatInfo(format).ext}
                  tool={SLUG}
                  className="w-full sm:w-auto"
                />
                <p className="text-xs text-muted-foreground">
                  Check the requirements on the official portal. We can&apos;t guarantee any portal will accept a file.
                </p>
              </div>
            )}
          </form>
        </Panel>
      </div>
    </div>
  );
}
