"use client";

import { useEffect, useRef, useState } from "react";
import { FileDown, RotateCw, Trash2, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ErrorState, Field, Panel, ProcessingStatus, ToggleGroup } from "@/components/tools/parts";
import { SortableList } from "@/components/tools/sortable-list";
import { Thumb } from "@/components/tools/thumb";
import { usePendingFiles } from "@/hooks/use-pending-files";
import { decodeImage } from "@/lib/image/decode";
import { drawImageTo } from "@/lib/image/draw";
import {
  pageSizeFor,
  placeImage,
  MARGIN_PT,
  type FitMode,
  type MarginOption,
  type Orientation,
  type PageSizeOption,
  type PdfLayout,
} from "@/lib/pdf/layout";
import { IMAGE_KINDS, LIMITS, intakeFiles, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { cn, formatBytes, safeFileName } from "@/lib/utils";

const SLUG = "image-to-pdf";
type Rotation = 0 | 90 | 180 | 270;

interface Item {
  id: string;
  file: File;
  width: number;
  height: number;
  rotation: Rotation;
  preview: ImageBitmap;
}

export function ImageToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [intakeErrors, setIntakeErrors] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [customW, setCustomW] = useState("210");
  const [customH, setCustomH] = useState("297");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState<MarginOption>("small");
  const [fit, setFit] = useState<FitMode>("fit");
  const [name, setName] = useState("documents");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const layout: PdfLayout = {
    pageSize,
    customMm: { width: Number(customW) || 210, height: Number(customH) || 297 },
    orientation,
    margin,
    fit,
  };

  async function addFiles(files: File[]) {
    const { accepted, errors } = await intakeFiles(files, IMAGE_KINDS, LIMITS.maxImages, items.length);
    const errs = [...errors];
    setAdding(true);
    const added: Item[] = [];
    for (const { file } of accepted) {
      try {
        const d = await decodeImage(file, false);
        // keep only a small copy for previews; the full image is decoded again when building the PDF
        const s = Math.min(1, 480 / Math.max(d.width, d.height));
        const small = drawImageTo(d.source, { size: { width: d.width * s, height: d.height * s } });
        const preview = await createImageBitmap(small);
        d.source.close();
        added.push({ id: crypto.randomUUID(), file, width: d.width, height: d.height, rotation: 0, preview });
      } catch (err) {
        errs.push(file.name + ": " + toUserMessage(err));
      }
    }
    setIntakeErrors(errs);
    setAdding(false);
    if (added.length) {
      setItems((list) => [...list, ...added]);
      setOutput(null);
      track(SLUG, "file_selected");
    }
  }
  usePendingFiles(SLUG, addFiles);

  useEffect(() => () => itemsRef.current.forEach((i) => i.preview.close()), []);

  const current = items.find((i) => i.id === selected) ?? items[0];

  // Draw the page layout preview for the selected image
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !current) return;
    const swapped = current.rotation === 90 || current.rotation === 270;
    const img = swapped ? { width: current.height, height: current.width } : { width: current.width, height: current.height };
    const page = pageSizeFor(img, layout);
    const scale = Math.min(260 / page.width, 340 / page.height);
    canvas.width = Math.round(page.width * scale);
    canvas.height = Math.round(page.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const place = placeImage(img, page, layout);
    const m = (pageSize === "original" ? 0 : MARGIN_PT[margin]) * scale;
    const drawn = drawImageTo(current.preview, {
      size: { width: Math.max(1, place.width * scale), height: Math.max(1, place.height * scale) },
      rotate: current.rotation,
    });
    ctx.save();
    ctx.beginPath();
    ctx.rect(m, m, canvas.width - 2 * m, canvas.height - 2 * m);
    ctx.clip();
    ctx.drawImage(drawn as CanvasImageSource, place.x * scale, place.y * scale);
    ctx.restore();
    if (m > 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#93c5fd";
      ctx.strokeRect(m, m, canvas.width - 2 * m, canvas.height - 2 * m);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, pageSize, customW, customH, orientation, margin, fit]);

  function update(id: string, patch: Partial<Item>) {
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    setOutput(null);
  }
  function removeItem(id: string) {
    setItems((list) => {
      list.find((i) => i.id === id)?.preview.close();
      return list.filter((i) => i.id !== id);
    });
    setOutput(null);
  }
  function move(from: number, to: number) {
    setItems((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
    setOutput(null);
  }
  function clearAll() {
    controller.current?.abort();
    items.forEach((i) => i.preview.close());
    setItems([]);
    setOutput(null);
    setJobError(null);
    setIntakeErrors([]);
  }

  async function generate() {
    if (!items.length) return;
    if (
      pageSize === "custom" &&
      (!(Number(customW) >= 20) || !(Number(customH) >= 20) || Number(customW) > 2000 || Number(customH) > 2000)
    ) {
      setJobError("Custom page size must be between 20 and 2000 mm on each side.");
      return;
    }
    setJobError(null);
    setOutput(null);
    setBusy(true);
    setProgress(0);
    controller.current = new AbortController();
    track(SLUG, "processing_started");
    try {
      const { imagesToPdf } = await import("@/lib/pdf/images-to-pdf");
      const bytes = await imagesToPdf(
        items.map((i) => ({ file: i.file, rotation: i.rotation })),
        layout,
        { title: name, signal: controller.current.signal, onProgress: (n) => setProgress(Math.round((n / items.length) * 100)) },
      );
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Panel title="Images">
        <div className="space-y-4">
          <Dropzone
            accept={IMAGE_KINDS}
            multiple
            onFiles={addFiles}
            disabled={busy || adding}
            compact={items.length > 0}
            hint={"JPG, PNG or WebP · up to " + LIMITS.maxImages + " images"}
          />
          {adding && <ProcessingStatus label="Adding images…" />}
          {intakeErrors.map((e) => (
            <ErrorState key={e} message={e} />
          ))}
          {items.length > 0 && (
            <>
              <SortableList
                label="Pages, in order"
                items={items}
                onMove={move}
                renderItem={(item) => (
                  <div className={cn("flex items-center gap-3 rounded-md", current?.id === item.id && "ring-2 ring-primary/40")}>
                    <button
                      type="button"
                      onClick={() => setSelected(item.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      aria-label={"Preview " + item.file.name}
                    >
                      <span style={{ transform: "rotate(" + item.rotation + "deg)" }} className="inline-block transition-transform">
                        <Thumb blob={item.file} alt="" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{item.file.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {item.width} × {item.height} · {formatBytes(item.file.size)}
                        </span>
                      </span>
                    </button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      aria-label={"Rotate " + item.file.name}
                      onClick={() => update(item.id, { rotation: ((item.rotation + 90) % 360) as Rotation })}
                    >
                      <RotateCw aria-hidden />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      aria-label={"Remove " + item.file.name}
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                )}
              />
              <Button variant="ghost" onClick={clearAll}>
                <Trash2 aria-hidden /> Clear all files
              </Button>
            </>
          )}
        </div>
      </Panel>

      <Panel title="Page setup">
        <div className="space-y-5">
          <Field label="Page size">
            <ToggleGroup
              label="Page size"
              value={pageSize}
              onChange={(v) => {
                setPageSize(v);
                setOutput(null);
              }}
              options={[
                { value: "a4", label: "A4" },
                { value: "letter", label: "Letter" },
                { value: "original", label: "Image size" },
                { value: "custom", label: "Custom" },
              ]}
            />
          </Field>
          {pageSize === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Width (mm)" htmlFor="pdf-cw">
                <Input
                  id="pdf-cw"
                  type="number"
                  inputMode="decimal"
                  value={customW}
                  onChange={(e) => {
                    setCustomW(e.target.value);
                    setOutput(null);
                  }}
                />
              </Field>
              <Field label="Height (mm)" htmlFor="pdf-ch">
                <Input
                  id="pdf-ch"
                  type="number"
                  inputMode="decimal"
                  value={customH}
                  onChange={(e) => {
                    setCustomH(e.target.value);
                    setOutput(null);
                  }}
                />
              </Field>
            </div>
          )}
          {pageSize !== "original" && (
            <>
              <Field label="Orientation">
                <ToggleGroup
                  label="Orientation"
                  value={orientation}
                  onChange={(v) => {
                    setOrientation(v);
                    setOutput(null);
                  }}
                  options={[
                    { value: "auto", label: "Auto" },
                    { value: "portrait", label: "Portrait" },
                    { value: "landscape", label: "Landscape" },
                  ]}
                />
              </Field>
              <Field label="Margins">
                <ToggleGroup
                  label="Margins"
                  value={margin}
                  onChange={(v) => {
                    setMargin(v);
                    setOutput(null);
                  }}
                  options={[
                    { value: "none", label: "None" },
                    { value: "small", label: "Small" },
                    { value: "medium", label: "Medium" },
                    { value: "large", label: "Large" },
                  ]}
                />
              </Field>
              <Field label="Image fit" hint="Fit shows the whole image. Fill covers the page and may crop edges.">
                <ToggleGroup
                  label="Image fit"
                  value={fit}
                  onChange={(v) => {
                    setFit(v);
                    setOutput(null);
                  }}
                  options={[
                    { value: "fit", label: "Fit" },
                    { value: "fill", label: "Fill" },
                    { value: "actual", label: "Actual size" },
                  ]}
                />
              </Field>
            </>
          )}
          {current && (
            <div className="flex flex-col items-center gap-2 rounded-lg bg-muted p-4">
              <canvas ref={canvasRef} className="max-w-full border bg-white shadow-sm" aria-label="Page layout preview" role="img" />
              <p className="text-xs text-muted-foreground">Layout preview: {current.file.name}</p>
            </div>
          )}
          <Field label="PDF file name" htmlFor="pdf-name">
            <Input id="pdf-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          {busy ? (
            <Button size="lg" variant="outline" onClick={() => controller.current?.abort()}>
              <X aria-hidden /> Cancel
            </Button>
          ) : (
            <Button size="lg" onClick={generate} disabled={!items.length}>
              <FileDown aria-hidden /> Create PDF ({items.length} page{items.length === 1 ? "" : "s"})
            </Button>
          )}
          {busy && <ProcessingStatus label="Building PDF…" value={progress} />}
          {jobError && <ErrorState message={jobError} />}
          {output && !busy && (
            <div className="space-y-3 rounded-lg border border-green-200 bg-green-50/60 p-4">
              <p className="text-sm" data-testid="pdf-result">
                PDF ready: {items.length} pages, <strong>{formatBytes(output.size)}</strong>
              </p>
              <DownloadButton blob={output} filename={safeFileName(name, "documents") + ".pdf"} tool={SLUG} label="Download PDF" />
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
