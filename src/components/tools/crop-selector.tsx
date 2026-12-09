"use client";

import { useRef, useState } from "react";
import type { Rect, Size } from "@/lib/image/dimensions";
import { useObjectUrl } from "@/hooks/use-object-url";

interface CropSelectorProps {
  preview: Blob;
  /** Size of the real image the rect refers to. */
  source: Size;
  value: Rect;
  onChange: (rect: Rect) => void;
}

/** Drag on the image to select a region. Coordinates are in source pixels. */
export function CropSelector({ preview, source, value, onChange }: CropSelectorProps) {
  const url = useObjectUrl(preview);
  const box = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [draft, setDraft] = useState<Rect | null>(null);

  function toSource(e: React.PointerEvent) {
    const r = box.current!.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
    const y = Math.min(Math.max(e.clientY - r.top, 0), r.height);
    return { x: (x / r.width) * source.width, y: (y / r.height) * source.height };
  }

  function rectFrom(a: { x: number; y: number }, b: { x: number; y: number }): Rect {
    const x = Math.round(Math.min(a.x, b.x));
    const y = Math.round(Math.min(a.y, b.y));
    return { x, y, width: Math.round(Math.abs(a.x - b.x)), height: Math.round(Math.abs(a.y - b.y)) };
  }

  const shown = draft ?? value;
  const pct = (n: number, total: number) => (n / total) * 100 + "%";
  const full = shown.x === 0 && shown.y === 0 && shown.width === source.width && shown.height === source.height;

  return (
    <div className="space-y-2">
      <div
        ref={box}
        className="bg-checker relative mx-auto w-full max-w-xl cursor-crosshair touch-none select-none overflow-hidden rounded-lg border"
        style={{ aspectRatio: source.width + " / " + source.height }}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          start.current = toSource(e);
          setDraft(null);
        }}
        onPointerMove={(e) => {
          if (start.current) setDraft(rectFrom(start.current, toSource(e)));
        }}
        onPointerUp={(e) => {
          if (!start.current) return;
          const rect = rectFrom(start.current, toSource(e));
          start.current = null;
          setDraft(null);
          // ignore taps; a real selection needs some size
          if (rect.width > 4 && rect.height > 4) onChange(rect);
        }}
      >
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Signature to crop" draggable={false} className="absolute inset-0 size-full object-fill" />
        )}
        {!full && (
          <div
            className="pointer-events-none absolute border-2 border-primary shadow-[0_0_0_9999px_rgba(15,23,42,0.35)]"
            style={{
              left: pct(shown.x, source.width),
              top: pct(shown.y, source.height),
              width: pct(shown.width, source.width),
              height: pct(shown.height, source.height),
            }}
          />
        )}
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Drag across the image to crop. Selected: {value.width} × {value.height} px
      </p>
    </div>
  );
}
