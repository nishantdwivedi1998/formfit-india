"use client";

import { useState } from "react";
import { Combine, FileText, Trash2 } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DownloadButton, ErrorState, Field, Notice, Panel, ProcessingStatus } from "@/components/tools/parts";
import { SortableList } from "@/components/tools/sortable-list";
import { usePdfFiles } from "@/hooks/use-pdf-files";
import { LIMITS, PDF_KINDS, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { formatBytes, safeFileName } from "@/lib/utils";

const SLUG = "pdf-merge";

export function PdfMergeTool() {
  const { items, errors, checking, add, remove, move, clear } = usePdfFiles(SLUG, { multiple: true });
  const [name, setName] = useState("merged");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);

  const valid = items.filter((i) => !i.error);
  const invalid = items.length - valid.length;
  const totalPages = valid.reduce((s, i) => s + (i.pages ?? 0), 0);

  async function merge() {
    setJobError(null);
    setOutput(null);
    if (valid.length < 2) {
      setJobError("Add at least two readable PDF files to merge.");
      return;
    }
    setBusy(true);
    setProgress(0);
    track(SLUG, "processing_started");
    try {
      const { mergePdfs } = await import("@/lib/pdf/pdf-lib");
      const buffers = await Promise.all(valid.map((i) => i.file.arrayBuffer()));
      const bytes = await mergePdfs(buffers, (n) => setProgress(Math.round((n / valid.length) * 100)));
      setOutput(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      track(SLUG, "processing_completed");
    } catch (err) {
      setJobError(toUserMessage(err));
      track(SLUG, "processing_failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel>
      <div className="space-y-4">
        <Dropzone
          accept={PDF_KINDS}
          multiple
          onFiles={(f) => {
            setOutput(null);
            add(f);
          }}
          disabled={busy}
          compact={items.length > 0}
          hint={"PDF files · up to " + LIMITS.maxPdfs}
        />
        {checking && <ProcessingStatus label="Checking files…" />}
        {errors.map((e) => (
          <ErrorState key={e} message={e} />
        ))}

        {items.length > 0 && (
          <>
            <SortableList
              label="PDFs to merge, in order"
              items={items}
              onMove={(a, b) => {
                setOutput(null);
                move(a, b);
              }}
              renderItem={(item) => (
                <div className="flex items-center gap-3">
                  <FileText className="size-5 shrink-0 text-primary" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={item.file.name}>
                      {item.file.name}
                    </p>
                    <p className={item.error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                      {item.error ?? item.pages + " page" + (item.pages === 1 ? "" : "s") + " · " + formatBytes(item.file.size)}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    aria-label={"Remove " + item.file.name}
                    onClick={() => {
                      setOutput(null);
                      remove(item.id);
                    }}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              )}
            />
            {invalid > 0 && (
              <Notice tone="warning">
                {invalid} file{invalid > 1 ? "s" : ""} can&apos;t be merged and will be skipped. Remove {invalid > 1 ? "them" : "it"} or
                replace with a readable PDF.
              </Notice>
            )}
            <p className="text-sm text-muted-foreground">
              {valid.length} files · {totalPages} pages in total
            </p>

            <Field label="File name" htmlFor="merge-name">
              <Input id="merge-name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="lg" onClick={merge} disabled={busy || valid.length < 2}>
                <Combine aria-hidden /> Merge {valid.length} PDFs
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={() => {
                  clear();
                  setOutput(null);
                  setJobError(null);
                }}
              >
                <Trash2 aria-hidden /> Clear all files
              </Button>
            </div>
          </>
        )}

        {busy && <ProcessingStatus label="Merging…" value={progress} />}
        {jobError && <ErrorState message={jobError} />}
        {output && !busy && (
          <div className="space-y-3 rounded-lg border border-green-200 bg-green-50/60 p-4">
            <p className="text-sm" data-testid="merge-result">
              Merged PDF ready: <strong>{totalPages} pages</strong>, {formatBytes(output.size)}
            </p>
            <DownloadButton blob={output} filename={safeFileName(name, "merged") + ".pdf"} tool={SLUG} label="Download merged PDF" />
          </div>
        )}
      </div>
    </Panel>
  );
}
