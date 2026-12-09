"use client";

import { useRef, useState } from "react";
import { FileArchive, Play, Trash2, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { BackgroundPicker, ErrorState, Field, Notice, Panel, ToggleGroup } from "@/components/tools/parts";
import { BatchList, type ItemStatus } from "@/components/tools/batch-list";
import { Thumb } from "@/components/tools/thumb";
import { usePendingFiles } from "@/hooks/use-pending-files";
import { decodeImage } from "@/lib/image/decode";
import { runRender } from "@/lib/image/run";
import { formatInfo, type OutputFormat } from "@/lib/image/formats";
import { runQueue } from "@/lib/queue";
import { downloadBlob, zipFiles } from "@/lib/download";
import { IMAGE_KINDS, LIMITS, intakeFiles, kindLabel, toUserMessage, type FileKind } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { stripExtension } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

const SLUG = "image-converter";

interface Item {
  id: string;
  file: File;
  kind: FileKind;
  status: ItemStatus;
  output?: Blob;
  outputName?: string;
  error?: string;
}

export function ImageConverterTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<OutputFormat>("png");
  const [quality, setQuality] = useState(90);
  const [background, setBackground] = useState("#ffffff");
  const [busy, setBusy] = useState(false);
  const [intakeErrors, setIntakeErrors] = useState<string[]>([]);
  const controller = useRef<AbortController | null>(null);
  const info = formatInfo(format);

  const update = (id: string, patch: Partial<Item>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  async function addFiles(files: File[]) {
    const { accepted, errors } = await intakeFiles(files, IMAGE_KINDS, LIMITS.maxImages, items.length);
    setIntakeErrors(errors);
    if (accepted.length) {
      setItems((list) => [
        ...list,
        ...accepted.map((v) => ({ id: crypto.randomUUID(), file: v.file, kind: v.kind, status: "queued" as const })),
      ]);
      track(SLUG, "file_selected");
    }
  }
  usePendingFiles(SLUG, addFiles);

  async function convertOne(item: Item, signal: AbortSignal) {
    update(item.id, { status: "processing", error: undefined });
    let bitmap: ImageBitmap | null = null;
    try {
      const decoded = await decodeImage(item.file, item.kind !== "jpeg");
      bitmap = decoded.source;
      const blob = await runRender(
        bitmap,
        { draw: { size: decoded, background: info.alpha ? null : background }, format, quality: quality / 100 },
        signal,
      );
      update(item.id, { status: "done", output: blob, outputName: stripExtension(item.file.name) + info.ext });
    } catch (err) {
      if (signal.aborted) update(item.id, { status: "cancelled" });
      else update(item.id, { status: "error", error: toUserMessage(err) });
    } finally {
      bitmap?.close();
    }
  }

  async function start(only?: string) {
    const todo = items.filter((it) => (only ? it.id === only : it.status !== "done"));
    if (!todo.length) return;
    controller.current = new AbortController();
    setBusy(true);
    track(SLUG, "processing_started");
    await runQueue(todo, convertOne, { concurrency: 1, signal: controller.current.signal });
    // anything never started after a cancel
    if (controller.current.signal.aborted) {
      setItems((list) => list.map((it) => (it.status === "queued" || it.status === "processing" ? { ...it, status: "cancelled" } : it)));
    }
    controller.current = null;
    setBusy(false);
    track(SLUG, "processing_completed");
  }

  function settingsChanged() {
    // outputs no longer match the settings, so they need converting again
    setItems((list) =>
      list.map((it) => (it.status === "done" ? { ...it, status: "queued", output: undefined, outputName: undefined } : it)),
    );
  }

  async function downloadAll() {
    const done = items.filter((it) => it.output);
    if (!done.length) return;
    try {
      const zip = await zipFiles(done.map((it) => ({ name: it.outputName!, blob: it.output! })));
      downloadBlob(zip, "converted-images.zip");
      track(SLUG, "download_clicked");
    } catch {
      toast.error("Couldn't create the ZIP file. Try downloading files one by one.");
    }
  }

  const doneCount = items.filter((it) => it.status === "done").length;
  const pendingCount = items.filter((it) => it.status !== "done").length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Panel title="Convert to">
        <div className="space-y-5">
          <ToggleGroup
            label="Output format"
            value={format}
            onChange={(v) => {
              setFormat(v);
              settingsChanged();
            }}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpeg", label: "JPG" },
              { value: "webp", label: "WebP" },
            ]}
          />
          {info.lossy && (
            <Field label={"Quality: " + quality + "%"}>
              <Slider
                aria-label="Quality"
                min={10}
                max={100}
                value={[quality]}
                onValueChange={(v) => setQuality(v[0])}
                onValueCommit={settingsChanged}
              />
            </Field>
          )}
          {info.alpha ? (
            <Notice tone="info">Transparency is kept when converting to {info.label}.</Notice>
          ) : (
            <BackgroundPicker
              value={background}
              onChange={(v) => {
                setBackground(v);
                settingsChanged();
              }}
              reason="JPG can't store transparency. Transparent areas in PNG or WebP files will be filled with this colour."
            />
          )}
        </div>
      </Panel>

      <Panel title="Files">
        <div className="space-y-4">
          <Dropzone
            accept={IMAGE_KINDS}
            multiple
            onFiles={addFiles}
            disabled={busy}
            compact={items.length > 0}
            hint={"JPG, PNG or WebP · up to " + LIMITS.maxImages + " files"}
          />
          {intakeErrors.map((e) => (
            <ErrorState key={e} message={e} />
          ))}
          {items.length > 0 && (
            <>
              <BatchList
                busy={busy}
                items={items.map((it) => ({
                  id: it.id,
                  name: it.file.name + " (" + kindLabel(it.kind) + ")",
                  size: it.file.size,
                  status: it.status,
                  outputSize: it.output?.size,
                  error: it.error,
                  thumb: <Thumb blob={it.output ?? it.file} alt={it.output ? "Converted preview" : "Original preview"} />,
                }))}
                onRemove={(id) => setItems((list) => list.filter((it) => it.id !== id))}
                onRetry={(id) => start(id)}
                onDownload={(id) => {
                  const it = items.find((x) => x.id === id);
                  if (it?.output) {
                    downloadBlob(it.output, it.outputName!);
                    track(SLUG, "download_clicked");
                  }
                }}
              />
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {busy ? (
                  <Button size="lg" variant="outline" onClick={() => controller.current?.abort()}>
                    <X aria-hidden /> Cancel
                  </Button>
                ) : (
                  <Button size="lg" onClick={() => start()} disabled={pendingCount === 0}>
                    <Play aria-hidden /> Convert {pendingCount > 0 ? pendingCount + " file" + (pendingCount > 1 ? "s" : "") : ""} to{" "}
                    {info.label}
                  </Button>
                )}
                <Button size="lg" variant="secondary" onClick={downloadAll} disabled={busy || doneCount === 0}>
                  <FileArchive aria-hidden /> Download all as ZIP
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => {
                    controller.current?.abort();
                    setItems([]);
                    setIntakeErrors([]);
                  }}
                >
                  <Trash2 aria-hidden /> Clear all files
                </Button>
              </div>
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
