"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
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
  SizeComparison,
  ToggleGroup,
} from "@/components/tools/parts";
import { useImageInput } from "@/hooks/use-image-input";
import { runRender } from "@/lib/image/run";
import { formatInfo, type OutputFormat } from "@/lib/image/formats";
import { resolveSize } from "@/lib/image/dimensions";
import { IMAGE_KINDS, kindLabel, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { stripExtension } from "@/lib/utils";

const SLUG = "image-compressor";
const presets = [
  { id: "high", label: "High Quality", quality: 90 },
  { id: "balanced", label: "Balanced", quality: 75 },
  { id: "small", label: "Smaller File", quality: 55 },
] as const;

export function ImageCompressorTool() {
  const { image, error, loading, load, reset } = useImageInput(SLUG);
  const [format, setFormat] = useState<"original" | OutputFormat>("original");
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState("");
  const [background, setBackground] = useState("#ffffff");
  const [output, setOutput] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);

  const outFormat: OutputFormat = format === "original" ? ((image?.kind as OutputFormat) ?? "jpeg") : format;
  const info = formatInfo(outFormat);
  const needsBackground = !!image?.hasAlpha && !info.alpha;
  const widthLimit = Number(maxWidth) > 0 ? Math.round(Number(maxWidth)) : null;

  useEffect(() => {
    if (!image) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      setJobError(null);
      track(SLUG, "processing_started");
      try {
        const size =
          widthLimit && widthLimit < image.width
            ? resolveSize(image, { width: widthLimit, keepAspect: true })
            : { width: image.width, height: image.height };
        const blob = await runRender(
          image.source,
          { draw: { size, background: needsBackground ? background : null }, format: outFormat, quality: quality / 100 },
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
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [image, outFormat, quality, background, needsBackground, widthLimit]);

  function startOver() {
    reset();
    setOutput(null);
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

  const larger = output && output.size >= image.file.size;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Panel title="Settings">
        <div className="space-y-6">
          <FileFacts name={image.file.name} size={image.file.size} width={image.width} height={image.height} type={kindLabel(image.kind)} />

          <Field label="Output format">
            <ToggleGroup
              label="Output format"
              value={format}
              onChange={setFormat}
              options={[
                { value: "original", label: "Same as original" },
                { value: "jpeg", label: "JPG" },
                { value: "webp", label: "WebP" },
                { value: "png", label: "PNG" },
              ]}
            />
          </Field>

          {info.lossy ? (
            <>
              <Field label="Quality preset">
                <ToggleGroup
                  label="Quality preset"
                  value={presets.find((p) => p.quality === quality)?.id ?? ("custom" as string)}
                  onChange={(id) => setQuality(presets.find((p) => p.id === id)?.quality ?? quality)}
                  options={presets.map((p) => ({ value: p.id, label: p.label }))}
                />
              </Field>
              <Field label={"Quality: " + quality + "%"} hint="Lower quality gives a smaller file but can show blur or blocky areas.">
                <Slider aria-label="Quality" min={10} max={100} step={1} value={[quality]} onValueChange={(v) => setQuality(v[0])} />
              </Field>
            </>
          ) : (
            <Notice tone="info">
              PNG is lossless, so there is no quality setting. To make a PNG smaller, reduce its width or switch to JPG or WebP.
            </Notice>
          )}

          <Field
            label="Maximum width (optional)"
            htmlFor="max-width"
            hint={"Leave empty to keep " + image.width + " px. Height follows the aspect ratio."}
          >
            <Input
              id="max-width"
              inputMode="numeric"
              type="number"
              min={1}
              placeholder={String(image.width)}
              value={maxWidth}
              onChange={(e) => setMaxWidth(e.target.value)}
            />
          </Field>

          {needsBackground && (
            <BackgroundPicker
              value={background}
              onChange={setBackground}
              reason={info.label + " doesn't support transparency. Choose the colour that will fill the transparent areas."}
            />
          )}

          <Button variant="outline" onClick={startOver}>
            <RotateCcw aria-hidden /> Reset and start again
          </Button>
        </div>
      </Panel>

      <Panel title="Result">
        <div className="space-y-4">
          <ImagePreview blob={output} alt="Compressed image preview" />
          {busy && <ProcessingStatus label="Compressing…" />}
          {jobError && <ErrorState message={jobError} />}
          {output && !busy && (
            <>
              <SizeComparison before={image.file.size} after={output.size} />
              {larger && (
                <Notice tone="warning">
                  This output is not smaller than your original. The image may already be well compressed. Try a lower quality, a smaller
                  width, or keep your original file.
                </Notice>
              )}
              <DownloadButton
                blob={output}
                filename={stripExtension(image.file.name) + "-compressed" + info.ext}
                tool={SLUG}
                className="w-full sm:w-auto"
              />
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
