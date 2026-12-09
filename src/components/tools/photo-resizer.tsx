"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  BackgroundPicker,
  DownloadButton,
  ErrorState,
  Field,
  FileFacts,
  ImagePreview,
  Panel,
  ProcessingStatus,
  ToggleGroup,
} from "@/components/tools/parts";
import { useImageInput } from "@/hooks/use-image-input";
import { runRender } from "@/lib/image/run";
import { formatInfo, type OutputFormat } from "@/lib/image/formats";
import { aspectPresets, centerCropRect, resolveSize, scaleSize, type Size } from "@/lib/image/dimensions";
import { IMAGE_KINDS, kindLabel, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "photo-resizer";
type Mode = "pixels" | "percent";
type AspectId = (typeof aspectPresets)[number]["id"];

export function PhotoResizerTool() {
  const { image, error, loading, load, reset } = useImageInput(SLUG);
  const [mode, setMode] = useState<Mode>("pixels");
  const [aspect, setAspect] = useState<AspectId>("original");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [keepAspect, setKeepAspect] = useState(true);
  const [percent, setPercent] = useState(50);
  const [format, setFormat] = useState<"original" | OutputFormat>("original");
  const [background, setBackground] = useState("#ffffff");
  const [output, setOutput] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);

  const outFormat: OutputFormat = format === "original" ? ((image?.kind as OutputFormat) ?? "jpeg") : format;
  const info = formatInfo(outFormat);
  const needsBackground = !!image?.hasAlpha && !info.alpha;

  // Crop region for the chosen ratio (centre crop, never stretches)
  const crop = useMemo(() => {
    if (!image) return null;
    const ratio = aspectPresets.find((a) => a.id === aspect)?.ratio;
    return ratio ? centerCropRect(image, ratio) : { x: 0, y: 0, width: image.width, height: image.height };
  }, [image, aspect]);

  const outSize: Size | null = useMemo(() => {
    if (!crop) return null;
    if (mode === "percent") return scaleSize(crop, percent);
    const lock = keepAspect || aspect !== "original";
    return resolveSize(crop, { width: Number(width) || null, height: Number(height) || null, keepAspect: lock });
  }, [crop, mode, percent, width, height, keepAspect, aspect]);

  // When the aspect is locked, typing one side fills in the other.
  function onWidth(v: string) {
    setWidth(v);
    if ((keepAspect || aspect !== "original") && crop && Number(v) > 0)
      setHeight(String(Math.round((Number(v) * crop.height) / crop.width)));
  }
  function onHeight(v: string) {
    setHeight(v);
    if ((keepAspect || aspect !== "original") && crop && Number(v) > 0)
      setWidth(String(Math.round((Number(v) * crop.width) / crop.height)));
  }

  useEffect(() => {
    if (!image || !outSize || !crop) return;
    if (outSize.width > 12000 || outSize.height > 12000) {
      setJobError("That size is too large. Please keep each side under 12,000 px.");
      setOutput(null);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      setJobError(null);
      track(SLUG, "processing_started");
      try {
        const blob = await runRender(
          image.source,
          { draw: { size: outSize, crop, background: needsBackground ? background : null }, format: outFormat, quality: 0.92 },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setOutput(blob);
        track(SLUG, "processing_completed");
      } catch (err) {
        if (controller.signal.aborted) return;
        setOutput(null);
        setJobError(toUserMessage(err));
        track(SLUG, "processing_failed");
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [image, outSize, crop, outFormat, background, needsBackground]);

  function startOver() {
    reset();
    setOutput(null);
    setWidth("");
    setHeight("");
    setAspect("original");
    setJobError(null);
  }

  if (!image) {
    return (
      <div className="space-y-3">
        <Dropzone accept={IMAGE_KINDS} onFiles={load} disabled={loading} hint="JPG, PNG or WebP, up to 25 MB" />
        {loading && <ProcessingStatus label="Reading image…" />}
        {error && <ErrorState message={error} />}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Panel title="Settings">
        <div className="space-y-6">
          <FileFacts name={image.file.name} size={image.file.size} width={image.width} height={image.height} type={kindLabel(image.kind)} />

          <Field label="Aspect ratio" hint="Other ratios crop the centre of the photo. Nothing is stretched.">
            <ToggleGroup
              label="Aspect ratio"
              value={aspect}
              onChange={(v) => {
                setAspect(v);
                setWidth("");
                setHeight("");
              }}
              options={aspectPresets.map((a) => ({ value: a.id, label: a.label }))}
            />
          </Field>

          <Field label="Resize by">
            <ToggleGroup
              label="Resize by"
              value={mode}
              onChange={setMode}
              options={[
                { value: "pixels", label: "Pixels" },
                { value: "percent", label: "Percentage" },
              ]}
            />
          </Field>

          {mode === "pixels" ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Width (px)" htmlFor="rs-w">
                  <Input
                    id="rs-w"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    placeholder={String(crop?.width)}
                    value={width}
                    onChange={(e) => onWidth(e.target.value)}
                  />
                </Field>
                <Field label="Height (px)" htmlFor="rs-h">
                  <Input
                    id="rs-h"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    placeholder={String(crop?.height)}
                    value={height}
                    onChange={(e) => onHeight(e.target.value)}
                  />
                </Field>
              </div>
              {aspect === "original" && (
                <div className="flex items-center gap-3">
                  <Switch id="rs-aspect" checked={keepAspect} onCheckedChange={setKeepAspect} />
                  <Label htmlFor="rs-aspect">Maintain aspect ratio</Label>
                </div>
              )}
              {!keepAspect && aspect === "original" && (
                <p className="text-xs text-amber-800">Aspect ratio is off, so the photo will be stretched to exactly these dimensions.</p>
              )}
            </div>
          ) : (
            <Field label={"Scale: " + percent + "%"}>
              <Slider aria-label="Resize percentage" min={5} max={200} step={1} value={[percent]} onValueChange={(v) => setPercent(v[0])} />
            </Field>
          )}

          <Field label="Output format">
            <ToggleGroup
              label="Output format"
              value={format}
              onChange={setFormat}
              options={[
                { value: "original", label: "Same as original" },
                { value: "jpeg", label: "JPG" },
                { value: "png", label: "PNG" },
                { value: "webp", label: "WebP" },
              ]}
            />
          </Field>

          {needsBackground && (
            <BackgroundPicker
              value={background}
              onChange={setBackground}
              reason="JPG doesn't support transparency. Choose the colour for transparent areas."
            />
          )}

          <Button variant="outline" onClick={startOver}>
            <RotateCcw aria-hidden /> Reset and start again
          </Button>
        </div>
      </Panel>

      <Panel title="Result">
        <div className="space-y-4">
          <ImagePreview blob={output} alt="Resized photo preview" />
          {outSize && (
            <p className="text-sm" data-testid="output-dimensions">
              New size:{" "}
              <strong>
                {outSize.width} × {outSize.height} px
              </strong>
              {output && !busy && <> · {formatBytes(output.size)}</>}
            </p>
          )}
          {busy && <ProcessingStatus label="Resizing…" />}
          {jobError && <ErrorState message={jobError} />}
          {output && !busy && outSize && (
            <DownloadButton
              blob={output}
              filename={stripExtension(image.file.name) + "-" + outSize.width + "x" + outSize.height + info.ext}
              tool={SLUG}
              className="w-full sm:w-auto"
            />
          )}
        </div>
      </Panel>
    </div>
  );
}
