"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { decodeImage, type DecodedImage } from "@/lib/image/decode";
import { IMAGE_KINDS, LIMITS, intakeFiles, toUserMessage, type FileKind } from "@/lib/validation/file";
import { track } from "@/lib/analytics/track";
import { usePendingFiles } from "@/hooks/use-pending-files";

export interface LoadedImage extends DecodedImage {
  file: File;
  kind: FileKind;
}

/** Single-image input: validates, decodes and cleans up the bitmap. */
export function useImageInput(slug: string) {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const current = useRef<LoadedImage | null>(null);

  const reset = useCallback(() => {
    current.current?.source.close();
    current.current = null;
    setImage(null);
    setError(null);
  }, []);

  const load = useCallback(
    async (files: File[]) => {
      setError(null);
      const { accepted, errors } = await intakeFiles(files.slice(0, 1), IMAGE_KINDS, LIMITS.maxImages);
      if (!accepted.length) {
        setError(errors[0] ?? "This file type is not supported.");
        return;
      }
      setLoading(true);
      try {
        const { file, kind } = accepted[0];
        const decoded = await decodeImage(file, kind !== "jpeg");
        current.current?.source.close();
        const next = { ...decoded, file, kind };
        current.current = next;
        setImage(next);
        track(slug, "file_selected");
      } catch (err) {
        setError(toUserMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [slug],
  );

  usePendingFiles(slug, load);

  useEffect(() => () => current.current?.source.close(), []);

  return { image, error, loading, load, reset, setError };
}
