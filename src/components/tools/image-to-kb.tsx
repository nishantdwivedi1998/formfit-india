"use client";

import { useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  BackgroundPicker,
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
import { useImageInput } from "@/hooks/use-image-input";
import { usePresetParams } from "@/hooks/use-preset-params";
import { runTarget } from "@/lib/image/run";
import type { TargetOutcome } from "@/lib/image/pipeline";
import { formatInfo, type OutputFormat } from "@/lib/image/formats";
import { resolveSize } from "@/lib/image/dimensions";
import { IMAGE_KINDS, kindLabel, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "image-to-kb";
const quick = [20, 50, 100, 200, 300];
const qualityPrefs = [
  { value: "quality", label: "Keep detail", minQuality: 0.6 },
  { value: "balanced", label: "Balanced", minQuality: 0.35 },
  { value: "size", label: "Keep dimensions", minQuality: 0.05 },
] as const;

type Pref = (typeof qualityPrefs)[number]["value"];

export interface ImageToKbProps {
  initialMaxKb?: number;
  initialMinKb?: number;
  initialWidth?: number;
  initialHeight?: number;
}

export function ImageToKbTool({ initialMaxKb = 50, initialMinKb, initialWidth, initialHeight }: ImageToKbProps) {
  const { image, error, loading, load, reset } = useImageInput(SLUG);
  const [targetKb, setTargetKb] = useState(String(initialMaxKb));
  const [maxKb, setMaxKb] = useState("");
  const [minKb, setMinKb] = useState(initialMinKb ? String(initialMinKb) : "");
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const [width, setWidth] = useState(initialWidth ? String(initialWidth) : "");
  const [height, setHeight] = useState(initialHeight ? String(initialHeight) : "");
  const [keepAspect, setKeepAspect] = useState(!(initialWidth && initialHeight));
  const [pref, setPref] = useState<Pref>("balanced");
  const [allowResize, setAllowResize] = useState(true);
  const [margin, setMargin] = useState(true);
  const [background, setBackground] = useState("#ffffff");
  const [result, setResult] = useState<TargetOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [jobError, setJobError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const presetLabel = usePresetParams((p) => {
    if (p.maxKb) setTargetKb(String(p.maxKb));
    if (p.minKb) setMinKb(String(p.minKb));
    if (p.width) setWidth(String(p.width));
    if (p.height) setHeight(String(p.height));
    if (p.width && p.height) setKeepAspect(false);
  });

  const info = formatInfo(format);
  const needsBackground = !!image?.hasAlpha && !info.alpha;
  const target = Number(targetKb);
  const hardMax = maxKb ? Number(maxKb) : target;
  const minimum = minKb ? Number(minKb) : 0;

  async function run() {
    if (!image) return;
    setJobError(null);
    setResult(null);
    if (!(target > 0) || !(hardMax > 0)) {
      setJobError("Enter a target size in KB greater than zero.");
      return;
    }
    if (hardMax < target) {
      setJobError("The maximum allowed size can't be smaller than the target size.");
      return;
    }
    if (minimum && minimum >= hardMax) {
      setJobError("The minimum size must be smaller than the maximum size.");
      return;
    }

    const size = resolveSize(image, {
      width: Number(width) || null,
      height: Number(height) || null,
      keepAspect,
    });
    // With both sides set and aspect lock off, fit inside the box on a background
    // instead of stretching the photo.
    const exactBox = !keepAspect && Number(width) > 0 && Number(height) > 0;
    // 1 KB = 1024 bytes. The optional margin guards against portals that round differently.
    const limitBytes = Math.floor(target * 1024 * (margin ? 0.98 : 1));

    controller.current = new AbortController();
    setBusy(true);
    setAttempt(0);
    track(SLUG, "processing_started");
    try {
      const outcome = await runTarget(
        image.source,
        {
          draw: { size, background: needsBackground || exactBox ? background : null, fit: exactBox ? "contain" : "stretch" },
          format,
          limitBytes,
          minQuality: qualityPrefs.find((p) => p.value === pref)!.minQuality,
          allowResize,
        },
        { onProgress: setAttempt, signal: controller.current.signal },
      );
      setResult(outcome);
      track(SLUG, outcome.size <= hardMax * 1024 ? "processing_completed" : "processing_failed");
    } catch (err) {
      setJobError(toUserMessage(err));
      if (!(err instanceof DOMException)) track(SLUG, "processing_failed");
    } finally {
      setBusy(false);
      controller.current = null;
    }
  }

  function startOver() {
    controller.current?.abort();
    reset();
    setResult(null);
    setJobError(null);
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
        <Dropzone accept={IMAGE_KINDS} onFiles={load} disabled={loading} hint="JPG, PNG or WebP photo or scan, up to 25 MB" />
        {loading && <ProcessingStatus label="Reading image…" />}
        {error && <ErrorState message={error} />}
      </div>
    );
  }

  const withinMax = result ? result.size <= hardMax * 1024 : false;
  const withinTarget = result ? result.size <= target * 1024 : false;
  const belowMin = result ? minimum > 0 && result.size < minimum * 1024 : false;
  const resized = result
    ? result.dimensions.width !== resolveSize(image, { width: Number(width) || null, height: Number(height) || null, keepAspect }).width
    : false;

  return (
    <div className="space-y-4">
      {presetBanner}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title="Requirements">
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <FileFacts
              name={image.file.name}
              size={image.file.size}
              width={image.width}
              height={image.height}
              type={kindLabel(image.kind)}
            />

            <div className="space-y-2">
              <span className="text-sm font-medium">Quick sizes</span>
              <div className="flex flex-wrap gap-2">
                {quick.map((kb) => (
                  <Button
                    key={kb}
                    variant={Number(targetKb) === kb ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTargetKb(String(kb))}
                  >
                    {kb} KB
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Target size (KB)" htmlFor="target-kb" hint="We aim to get as close as possible to this, without going over.">
                <Input
                  id="target-kb"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="any"
                  required
                  value={targetKb}
                  onChange={(e) => setTargetKb(e.target.value)}
                />
              </Field>
              <Field label="Maximum allowed (KB)" htmlFor="max-kb" hint="The hard limit from the form. Defaults to the target.">
                <Input
                  id="max-kb"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="any"
                  placeholder={targetKb}
                  value={maxKb}
                  onChange={(e) => setMaxKb(e.target.value)}
                />
              </Field>
              <Field label="Minimum (KB, optional)" htmlFor="min-kb" hint="Some forms reject files that are too small.">
                <Input
                  id="min-kb"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={minKb}
                  onChange={(e) => setMinKb(e.target.value)}
                />
              </Field>
            </div>

            <Field label="Output format">
              <ToggleGroup
                label="Output format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "jpeg", label: "JPG" },
                  { value: "webp", label: "WebP" },
                  { value: "png", label: "PNG" },
                ]}
              />
            </Field>
            {format === "png" && (
              <Notice tone="info">
                PNG has no quality setting, so the only way to reach a size is by reducing dimensions. JPG usually gives better results for
                photos.
              </Notice>
            )}

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Dimensions in pixels (optional)</legend>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  aria-label="Width in pixels"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder={"Width (" + image.width + ")"}
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                />
                <Input
                  aria-label="Height in pixels"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder={"Height (" + image.height + ")"}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch id="kb-aspect" checked={keepAspect} onCheckedChange={setKeepAspect} />
                <Label htmlFor="kb-aspect">Keep aspect ratio</Label>
              </div>
              {!keepAspect && Number(width) > 0 && Number(height) > 0 && (
                <p className="text-xs text-muted-foreground">
                  The photo is fitted inside {width} × {height} px and any empty space is filled with the background colour, so it
                  isn&apos;t stretched.
                </p>
              )}
            </fieldset>

            <Field label="Quality preference" hint="How low the quality may go before the image is made smaller.">
              <ToggleGroup
                label="Quality preference"
                value={pref}
                onChange={setPref}
                options={qualityPrefs.map((p) => ({ value: p.value, label: p.label }))}
              />
            </Field>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Switch id="kb-resize" checked={allowResize} onCheckedChange={setAllowResize} />
                <Label htmlFor="kb-resize">Reduce dimensions if the size can&apos;t be reached</Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="kb-margin" checked={margin} onCheckedChange={setMargin} />
                <Label htmlFor="kb-margin">Leave a 2% safety margin</Label>
              </div>
            </div>

            {(needsBackground || (!keepAspect && Number(width) > 0 && Number(height) > 0)) && (
              <BackgroundPicker
                value={background}
                onChange={setBackground}
                reason={
                  needsBackground
                    ? "JPG doesn't support transparency. Choose the colour for transparent areas."
                    : "Used for any empty space around the photo."
                }
              />
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" disabled={busy}>
                Compress to {targetKb || "…"} KB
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
          </form>
        </Panel>

        <Panel title="Result">
          <div className="space-y-4">
            <ImagePreview blob={result?.blob ?? null} alt="Compressed photo preview" />
            {busy && <ProcessingStatus label={"Trying settings… attempt " + attempt} />}
            {jobError && <ErrorState message={jobError} />}
            {result && !busy && (
              <>
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <Stat label="Final size" value={formatBytes(result.size)} testId="final-size" />
                  <Stat label="Bytes" value={result.size.toLocaleString("en-IN")} />
                  <Stat label="Dimensions" value={result.dimensions.width + " × " + result.dimensions.height} />
                  <Stat label="Quality" value={info.lossy ? Math.round(result.quality * 100) + "%" : "Lossless"} />
                </dl>
                {withinTarget && !belowMin && (
                  <Notice tone="success">
                    Done. The file is {formatBytes(result.size)}, under your {target} KB target
                    {maxKb ? " and " + hardMax + " KB maximum" : ""}.{resized && " The dimensions were reduced to reach this size."}
                  </Notice>
                )}
                {!withinTarget && withinMax && (
                  <Notice tone="warning">
                    The {target} KB target couldn&apos;t be reached, but the file is within your {hardMax} KB maximum.
                  </Notice>
                )}
                {!withinMax && (
                  <Notice tone="warning">
                    The target size could not be reached. The smallest result was {formatBytes(result.size)}.{" "}
                    {allowResize
                      ? "Try smaller dimensions or the “Keep dimensions” preference."
                      : "Turn on “Reduce dimensions” or enter smaller dimensions."}
                  </Notice>
                )}
                {belowMin && (
                  <Notice tone="warning">
                    This file is below your {minimum} KB minimum even at the highest quality. Try larger dimensions or check whether the
                    form really needs a minimum.
                  </Notice>
                )}
                {withinMax && (
                  <DownloadButton
                    blob={result.blob}
                    filename={stripExtension(image.file.name) + "-" + Math.ceil(result.size / 1024) + "kb" + info.ext}
                    tool={SLUG}
                    className="w-full sm:w-auto"
                  />
                )}
              </>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Stat({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div className="rounded-lg bg-muted p-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-semibold" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}
