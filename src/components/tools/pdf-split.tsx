"use client";

import { useState } from "react";
import { FileArchive, FileText, RotateCcw, Scissors } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ErrorState, Field, Panel, ProcessingStatus, ToggleGroup } from "@/components/tools/parts";
import { usePdfFiles } from "@/hooks/use-pdf-files";
import { describeGroup, flattenRanges, parseRanges } from "@/lib/pdf/ranges";
import { downloadBlob, zipFiles } from "@/lib/download";
import { PDF_KINDS, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, stripExtension } from "@/lib/utils";

const SLUG = "pdf-split";
type Mode = "selected" | "ranges" | "every";

interface Part {
  name: string;
  blob: Blob;
  label: string;
}

export function PdfSplitTool() {
  const { items, errors, checking, add, clear } = usePdfFiles(SLUG, { multiple: false });
  const [mode, setMode] = useState<Mode>("selected");
  const [ranges, setRanges] = useState("1");
  const [busy, setBusy] = useState(false);
  const [parts, setParts] = useState<Part[]>([]);
  const [jobError, setJobError] = useState<string | null>(null);
  const item = items[0];

  async function split() {
    if (!item?.pages) return;
    setJobError(null);
    setParts([]);
    let groups: number[][];
    try {
      groups =
        mode === "every"
          ? Array.from({ length: item.pages }, (_, i) => [i])
          : mode === "selected"
            ? [flattenRanges(parseRanges(ranges, item.pages))]
            : parseRanges(ranges, item.pages);
    } catch (err) {
      setJobError(err instanceof RangeError ? err.message : toUserMessage(err));
      return;
    }
    setBusy(true);
    track(SLUG, "processing_started");
    try {
      const { loadPdf, extractPages } = await import("@/lib/pdf/pdf-lib");
      const doc = await loadPdf(await item.file.arrayBuffer());
      const base = stripExtension(item.file.name);
      const out: Part[] = [];
      for (const g of groups) {
        const bytes = await extractPages(doc, g);
        const label = mode === "selected" ? g.length + " selected page" + (g.length > 1 ? "s" : "") : describeGroup(g);
        const suffix =
          mode === "selected" ? "selected" : g.length === 1 ? "page-" + (g[0] + 1) : "pages-" + (g[0] + 1) + "-" + (g[g.length - 1] + 1);
        out.push({ name: base + "-" + suffix + ".pdf", blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), label });
      }
      setParts(out);
      track(SLUG, "processing_completed");
    } catch (err) {
      setJobError(toUserMessage(err));
      track(SLUG, "processing_failed");
    } finally {
      setBusy(false);
    }
  }

  async function downloadZip() {
    const zip = await zipFiles(parts.map((p) => ({ name: p.name, blob: p.blob })));
    downloadBlob(zip, stripExtension(item!.file.name) + "-split.zip");
    track(SLUG, "download_clicked");
  }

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

  const reset = () => {
    clear();
    setParts([]);
    setJobError(null);
  };

  return (
    <Panel>
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
          <FileText className="size-5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{item.file.name}</p>
            <p className="text-xs text-muted-foreground" data-testid="page-count">
              {item.pages ? item.pages + " pages" : "Unreadable"} · {formatBytes(item.file.size)}
            </p>
          </div>
        </div>
        {item.error ? (
          <ErrorState message={item.error} onReset={reset} />
        ) : (
          <>
            <Field label="What do you want to extract?">
              <ToggleGroup
                label="Split mode"
                value={mode}
                onChange={(m) => {
                  setMode(m);
                  setParts([]);
                }}
                options={[
                  { value: "selected", label: "Selected pages → one PDF" },
                  { value: "ranges", label: "Each range → separate PDF" },
                  { value: "every", label: "Every page → separate PDF" },
                ]}
              />
            </Field>
            {mode !== "every" && (
              <Field label="Pages" htmlFor="split-ranges" hint={"Use commas and dashes, e.g. 1-3, 5, 8-  (pages 1 to " + item.pages + ")"}>
                <Input id="split-ranges" value={ranges} onChange={(e) => setRanges(e.target.value)} />
              </Field>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="lg" onClick={split} disabled={busy}>
                <Scissors aria-hidden /> Split PDF
              </Button>
              <Button size="lg" variant="outline" onClick={reset}>
                <RotateCcw aria-hidden /> Choose another PDF
              </Button>
            </div>
          </>
        )}

        {busy && <ProcessingStatus label="Extracting pages…" />}
        {jobError && <ErrorState message={jobError} />}
        {parts.length > 0 && !busy && (
          <div className="space-y-3">
            <ul className="divide-y rounded-lg border" data-testid="split-results">
              {parts.map((p) => (
                <li key={p.name} className="flex items-center justify-between gap-3 p-3 text-sm">
                  <span className="min-w-0 truncate">
                    {p.label} · {formatBytes(p.blob.size)}
                  </span>
                  <DownloadButton blob={p.blob} filename={p.name} tool={SLUG} size="sm" label="Download" />
                </li>
              ))}
            </ul>
            {parts.length > 1 && (
              <Button size="lg" variant="secondary" onClick={downloadZip}>
                <FileArchive aria-hidden /> Download all as ZIP
              </Button>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
