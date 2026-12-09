"use client";

import { useEffect, useRef } from "react";
import { takePendingFiles } from "@/lib/handoff";
import { track } from "@/lib/analytics/track";

/** Picks up files chosen on the home page and records that the tool was opened. */
export function usePendingFiles(slug: string, onFiles: (files: File[]) => void) {
  const handler = useRef(onFiles);
  handler.current = onFiles;
  useEffect(() => {
    track(slug, "tool_opened");
    const files = takePendingFiles(slug);
    if (files?.length) handler.current(files);
  }, [slug]);
}
