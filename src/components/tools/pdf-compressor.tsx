"use client";

import { useRef, useState } from "react";
import { FileText, Minimize2, RotateCcw, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { DownloadButton, ErrorState, Field, Notice, Panel, ProcessingStatus, SizeComparison, ToggleGroup } from "@/components/tools/parts";
import { usePdfFiles } from "@/hooks/use-pdf-files";
import { PDF_KINDS, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "pdf-compressor";
type Method = "lossless" | "images";
const levels = {
  light: { label: "Light (150 DPI)", dpi: 150, quality: 0.8 },
  medium: { label: "Medium (110 DPI)", dpi: 110, quality: 0.7 },
  strong: { label: "Strong (80 DPI)", dpi: 80, quality: 0.6 },
} as const;
type Level = keyof typeof levels;

export function PdfCompressorTool() {
  const { items, errors, checking, add, clear } = usePdfFiles(SLUG, { multiple: false });
  const [method, setMethod] = useState<Method>("lossless");
  const [level, setLevel] = useState<Level>("medium");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const item = items[0];

  async function compress() {
    if (!item?.pages) return;
    setJobError(null);
    setOutput(null);
    setBusy(true);
    setProgress(0);
    controller.current = new AbortController();
    track(SLUG, "processing_started");
    try {
      const data = await item.file.arrayBuffer();
      let bytes: Uint8Array;
      if (method === "lossless") {
        const { optimizePdf } = await import("@/lib/pdf/pdf-lib");
        bytes = await optimizePdf(data);
      } else {
        const { rasterizePdf } = await import("@/lib/pdf/compress");
        const l = levels[level];
        bytes = await rasterizePdf(data, {
          dpi: l.dpi,
          quality: l.quality,
          signal: controller.current.signal,
          onProgress: (d, t) => setProgress(Math.round((d / t) * 100)),
        });
      }
      setOutput(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      track(SLUG, "processing_completed");
    } catch (err) {
      setJobError(toUserMessage(err));
      track(SLUG, "processing_failed");
    } finally {
      setBusy(false);
      controller.current = null;
    }
  }

  const reset = () => {
    controller.current?.abort();
    clear();
    setOutput(null);
    setJobError(null);
  };

  if (!item) {
    return (
      <div className="space-y-3">
        <Dropzone accept={PDF_KINDS} onFiles={add} disabled={checking} hint="One PDF, up to 100 MB" />
        {checking && <ProcessingStatus label="Reading PDF…" />}
        {errors.map((e) => (
          <ErrorState key={e} message={e} />
        ))}
      </div>
    );
  }

  const saved = output ? item.file.size - output.size : 0;
  const meaningful = output ? saved / item.file.size >= 0.05 : false;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel title="Settings">
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
            <FileText className="size-5 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {item.pages ? item.pages + " pages" : "Unreadable"} · {formatBytes(item.file.size)}
              </p>
            </div>
          </div>
          {item.error ? (
            <ErrorState message={item.error} onReset={reset} />
          ) : (
            <>
              <Field label="Method">
                <ToggleGroup
                  label="Compression method"
                  value={method}
                  onChange={(m) => {
                    setMethod(m);
                    setOutput(null);
                  }}
                  options={[
                    { value: "lossless", label: "Lossless clean-up" },
                    { value: "images", label: "Rebuild as images" },
                  ]}
                />
              </Field>
              {method === "lossless" ? (
                <Notice tone="info">
                  Keeps text, quality and layout exactly as they are, and removes unused data. Savings are often small. Bookmarks and
                  fillable form fields may not be kept.
                </Notice>
              ) : (
                <>
                  <Notice tone="warning">
                    Each page is re-rendered as a JPEG image. Best for scanned documents and photos. Text will no longer be selectable or
                    searchable, and fine print may look softer. Check the result before you use it.
                  </Notice>
                  <Field label="Strength">
                    <ToggleGroup
                      label="Compression strength"
                      value={level}
                      onChange={(l) => {
                        setLevel(l);
                        setOutput(null);
                      }}
                      options={(Object.keys(levels) as Level[]).map((k) => ({ value: k, label: levels[k].label }))}
                    />
                  </Field>
                </>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                {busy ? (
                  <Button size="lg" variant="outline" onClick={() => controller.current?.abort()}>
                    <X aria-hidden /> Cancel
                  </Button>
                ) : (
                  <Button size="lg" onClick={compress}>
                    <Minimize2 aria-hidden /> Compress PDF
                  </Button>
                )}
                <Button size="lg" variant="ghost" onClick={reset}>
                  <RotateCcw aria-hidden /> Choose another PDF
                </Button>
              </div>
            </>
          )}
        </div>
      </Panel>
      <Panel title="Result">
        <div className="space-y-4">
          {busy && <ProcessingStatus label="Compressing…" value={method === "images" ? progress : undefined} />}
          {jobError && <ErrorState message={jobError} />}
          {!output && !busy && !jobError && <p className="text-sm text-muted-foreground">Results appear here after compressing.</p>}
          {output && !busy && (
            <>
              <SizeComparison before={item.file.size} after={output.size} />
              {meaningful ? (
                <Notice tone="success">The PDF is {formatBytes(saved)} smaller.</Notice>
              ) : (
                <Notice tone="warning">
                  {saved > 0 ? "Only a small saving was possible." : "This PDF could not be made smaller with this method."} It is probably
                  already compressed or contains mostly text and vector graphics.
                  {method === "lossless"
                    ? " For scanned documents, try “Rebuild as images”."
                    : " Keep your original file if the saving isn't worth it."}
                </Notice>
              )}
              {saved > 0 && (
                <DownloadButton
                  blob={output}
                  filename={stripExtension(item.file.name) + "-compressed.pdf"}
                  tool={SLUG}
                  label="Download compressed PDF"
                />
              )}
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
