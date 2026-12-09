"use client";

import { useCallback, useState } from "react";
import { LIMITS, PDF_KINDS, intakeFiles, toUserMessage } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { usePendingFiles } from "@/hooks/use-pending-files";

export interface PdfItem {
  id: string;
  file: File;
  pages: number | null;
  error?: string;
}

/** List of validated PDFs with page counts. Encrypted or broken files are flagged. */
export function usePdfFiles(slug: string, opts: { multiple: boolean }) {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);

  const add = useCallback(
    async (files: File[]) => {
      const max = opts.multiple ? LIMITS.maxPdfs : 1;
      const existing = opts.multiple ? items.length : 0;
      const { accepted, errors: errs } = await intakeFiles(opts.multiple ? files : files.slice(0, 1), PDF_KINDS, max, existing);
      setErrors(errs);
      if (!accepted.length) return;
      setChecking(true);
      const { pageCountOf } = await import("@/lib/pdf/pdf-lib");
      const added: PdfItem[] = [];
      for (const { file } of accepted) {
        try {
          added.push({ id: crypto.randomUUID(), file, pages: await pageCountOf(file) });
        } catch (err) {
          added.push({ id: crypto.randomUUID(), file, pages: null, error: toUserMessage(err) });
        }
      }
      setItems((list) => (opts.multiple ? [...list, ...added] : added));
      setChecking(false);
      track(slug, "file_selected");
    },
    [items.length, opts.multiple, slug],
  );

  usePendingFiles(slug, add);

  const remove = (id: string) => setItems((list) => list.filter((i) => i.id !== id));
  const move = (from: number, to: number) =>
    setItems((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  const clear = () => {
    setItems([]);
    setErrors([]);
  };

  return { items, errors, checking, add, remove, move, clear, setItems };
}
