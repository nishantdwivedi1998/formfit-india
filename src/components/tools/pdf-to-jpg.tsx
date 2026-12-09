"use client";

import { useRef, useState } from "react";
import { FileArchive, FileText, Images, RotateCcw, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { DownloadButton, ErrorState, Field, Notice, Panel, ProcessingStatus, ToggleGroup } from "@/components/tools/parts";
import { Thumb } from "@/components/tools/thumb";
import { usePdfFiles } from "@/hooks/use-pdf-files";
import { flattenRanges, parseRanges } from "@/lib/pdf/ranges";
import { canvasToBlob } from "@/lib/image/draw";
import { downloadBlob, zipFiles } from "@/lib/download";
import { PDF_KINDS, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "pdf-to-jpg";

interface PageImage {
  page: number;
  name: string;
  blob: Blob;
}

export function PdfToJpgTool() {
  const { items, errors, checking, add, clear } = usePdfFiles(SLUG, { multiple: false });
  const [pages, setPages] = useState("");
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [quality, setQuality] = useState(85);
  const [dpi, setDpi] = useState<"72" | "150" | "200" | "300">("150");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [images, setImages] = useState<PageImage[]>([]);
  const [jobError, setJobError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const item = items[0];
  const heavy = item?.pages && (item.pages > 40 || item.file.size > 30 * 1024 * 1024 || (dpi === "300" && item.pages > 10));

  async function convert() {
    if (!item?.pages) return;
    setJobError(null);
    setImages([]);
    let selected: number[];
    try {
      selected = pages.trim() ? flattenRanges(parseRanges(pages, item.pages)) : Array.from({ length: item.pages }, (_, i) => i);
    } catch (err) {
      setJobError(err instanceof RangeError ? err.message : toUserMessage(err));
      return;
    }
    controller.current = new AbortController();
    const signal = controller.current.signal;
    setBusy(true);
    setProgress({ done: 0, total: selected.length });
    track(SLUG, "processing_started");
    const { openPdf, renderPage, releaseCanvas } = await import("@/lib/pdf/pdfjs");
    let opened: Awaited<ReturnType<typeof openPdf>> | null = null;
    try {
      opened = await openPdf(await item.file.arrayBuffer());
      const base = stripExtension(item.file.name);
      const mime = format === "jpeg" ? "image/jpeg" : "image/png";
      const ext = format === "jpeg" ? ".jpg" : ".png";
      for (let i = 0; i < selected.length; i++) {
        if (signal.aborted) break;
        const n = selected[i] + 1;
        const { canvas } = await renderPage(opened.doc, n, Number(dpi));
        const blob = await canvasToBlob(canvas, mime, format === "jpeg" ? quality / 100 : undefined);
        releaseCanvas(canvas);
        setImages((list) => [...list, { page: n, name: base + "-page-" + n + ext, blob }]);
        setProgress({ done: i + 1, total: selected.length });
      }
      track(SLUG, signal.aborted ? "processing_failed" : "processing_completed");
    } catch (err) {
      setJobError(toUserMessage(err));
      track(SLUG, "processing_failed");
    } finally {
      await opened?.close();
      setBusy(false);
      controller.current = null;
    }
  }

  async function downloadZip() {
    const zip = await zipFiles(images.map((i) => ({ name: i.name, blob: i.blob })));
    downloadBlob(zip, stripExtension(item!.file.name) + "-images.zip");
    track(SLUG, "download_clicked");
  }

  const reset = () => {
    controller.current?.abort();
    clear();
    setImages([]);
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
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
              <Field
                label="Pages (optional)"
                htmlFor="jpg-pages"
                hint={"Leave empty for all " + item.pages + " pages, or enter e.g. 1-3, 5"}
              >
                <Input id="jpg-pages" value={pages} onChange={(e) => setPages(e.target.value)} placeholder={"1-" + item.pages} />
              </Field>
              <Field label="Image format">
                <ToggleGroup
                  label="Image format"
                  value={format}
                  onChange={setFormat}
                  options={[
                    { value: "jpeg", label: "JPG" },
                    { value: "png", label: "PNG" },
                  ]}
                />
              </Field>
              {format === "jpeg" && (
                <Field label={"Quality: " + quality + "%"}>
                  <Slider aria-label="Image quality" min={30} max={100} value={[quality]} onValueChange={(v) => setQuality(v[0])} />
                </Field>
              )}
              <Field label="Resolution" hint="150 DPI is fine for viewing and most uploads. Use 300 DPI for printing.">
                <ToggleGroup
                  label="Resolution"
                  value={dpi}
                  onChange={setDpi}
                  options={[
                    { value: "72", label: "72 DPI" },
                    { value: "150", label: "150 DPI" },
                    { value: "200", label: "200 DPI" },
                    { value: "300", label: "300 DPI" },
                  ]}
                />
              </Field>
              {heavy && (
                <Notice tone="warning">
                  This is a large job and may need a lot of memory. On a phone, convert fewer pages at a time or use a lower resolution.
                </Notice>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                {busy ? (
                  <Button size="lg" variant="outline" onClick={() => controller.current?.abort()}>
                    <X aria-hidden /> Cancel
                  </Button>
                ) : (
                  <Button size="lg" onClick={convert}>
                    <Images aria-hidden /> Convert to {format === "jpeg" ? "JPG" : "PNG"}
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

      <Panel title="Images">
        <div className="space-y-4">
          {busy && (
            <ProcessingStatus
              label={"Rendering page " + Math.min(progress.done + 1, progress.total) + " of " + progress.total + "…"}
              value={progress.total ? (progress.done / progress.total) * 100 : 0}
            />
          )}
          {jobError && <ErrorState message={jobError} />}
          {images.length === 0 && !busy && !jobError && <p className="text-sm text-muted-foreground">Converted pages will appear here.</p>}
          {images.length > 0 && (
            <ul className="divide-y rounded-lg border" data-testid="page-images">
              {images.map((img) => (
                <li key={img.page} className="flex items-center gap-3 p-2">
                  <Thumb blob={img.blob} alt={"Page " + img.page} />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    Page {img.page} · {formatBytes(img.blob.size)}
                  </span>
                  <DownloadButton blob={img.blob} filename={img.name} tool={SLUG} size="sm" label="Download" />
                </li>
              ))}
            </ul>
          )}
          {images.length > 1 && !busy && (
            <Button size="lg" variant="secondary" onClick={downloadZip}>
              <FileArchive aria-hidden /> Download all as ZIP
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}
