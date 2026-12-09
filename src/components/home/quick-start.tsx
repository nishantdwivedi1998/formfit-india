"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, FileText, Image as ImageIcon, X } from "lucide-react";
import { Dropzone } from "@/components/upload/dropzone";
import { Button } from "@/components/ui/button";
import { setPendingFiles } from "@/lib/handoff";
import { IMAGE_KINDS, PDF_KINDS, sniffKind } from "@/lib/validation/file";
import { getTool, toolHref } from "@/lib/tools";
import { formatBytes } from "@/lib/utils";

const imageChoices = ["image-to-kb", "photo-resizer", "signature-resizer", "image-compressor", "image-converter", "image-to-pdf"];
const pdfChoices = ["pdf-compressor", "pdf-merge", "pdf-split", "pdf-to-jpg"];

export function QuickStart() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [kind, setKind] = useState<"image" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(list: File[]) {
    setError(null);
    const kinds = await Promise.all(list.map((f) => sniffKind(f)));
    const isImage = kinds.every((k) => k !== null && IMAGE_KINDS.includes(k));
    const isPdf = kinds.every((k) => k !== null && PDF_KINDS.includes(k));
    if (!isImage && !isPdf) {
      setFiles([]);
      setKind(null);
      setError(
        kinds.some((k) => k === null)
          ? "This file type is not supported. Use JPG, PNG, WebP or PDF."
          : "Please choose either images or PDFs, not both at once.",
      );
      return;
    }
    setFiles(list);
    setKind(isImage ? "image" : "pdf");
  }

  function openTool(slug: string) {
    setPendingFiles(slug, files);
    router.push(toolHref(slug));
  }

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold">What do you want to prepare?</h2>
      {files.length === 0 ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">Choose a file and we&apos;ll suggest the right tool.</p>
          <Dropzone className="mt-4" accept={[...IMAGE_KINDS, ...PDF_KINDS]} multiple onFiles={handleFiles} hint="JPG, PNG, WebP or PDF" />
          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
            <Link href={toolHref("image-to-kb")} className="flex items-center gap-2 rounded-lg border p-3 hover:bg-muted">
              <ImageIcon className="size-4 text-primary" aria-hidden /> Photo to KB
            </Link>
            <Link href={toolHref("signature-resizer")} className="flex items-center gap-2 rounded-lg border p-3 hover:bg-muted">
              <ImageIcon className="size-4 text-primary" aria-hidden /> Signature
            </Link>
            <Link href={toolHref("image-to-pdf")} className="flex items-center gap-2 rounded-lg border p-3 hover:bg-muted">
              <FileText className="size-4 text-primary" aria-hidden /> Image to PDF
            </Link>
            <Link href={toolHref("pdf-compressor")} className="flex items-center gap-2 rounded-lg border p-3 hover:bg-muted">
              <FileText className="size-4 text-primary" aria-hidden /> Compress PDF
            </Link>
          </div>
        </>
      ) : (
        <div className="mt-3">
          <div className="flex items-start justify-between gap-3 rounded-lg bg-muted p-3 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{files.length === 1 ? files[0].name : files.length + " files selected"}</p>
              <p className="text-muted-foreground">{formatBytes(files.reduce((s, f) => s + f.size, 0))}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear selection"
              onClick={() => {
                setFiles([]);
                setKind(null);
              }}
            >
              <X aria-hidden />
            </Button>
          </div>
          <p className="mt-4 text-sm font-medium">Choose a tool:</p>
          <ul className="mt-2 grid gap-2">
            {(kind === "image" ? imageChoices : pdfChoices).map((slug) => {
              const tool = getTool(slug);
              return (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => openTool(slug)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left text-sm hover:border-blue-300 hover:bg-blue-50"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <tool.icon className="size-4 text-primary" aria-hidden /> {tool.name}
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
