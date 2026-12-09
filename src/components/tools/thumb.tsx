"use client";

import { useObjectUrl } from "@/hooks/use-object-url";

export function Thumb({ blob, alt }: { blob: Blob; alt: string }) {
  const url = useObjectUrl(blob);
  return (
    <span className="bg-checker flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border">
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="max-h-full max-w-full object-contain" />
      )}
    </span>
  );
}
