"use client";

import { useEffect, useState } from "react";

export interface PresetParams {
  maxKb?: number;
  minKb?: number;
  width?: number;
  height?: number;
  label?: string;
}

const num = (v: string | null) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 && n < 100_000 ? n : undefined;
};

/** Reads ?max=&min=&w=&h=&preset= set by links on the presets page. */
export function usePresetParams(onLoad: (p: PresetParams) => void) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.size) return;
    const p: PresetParams = {
      maxKb: num(q.get("max")),
      minKb: num(q.get("min")),
      width: num(q.get("w")),
      height: num(q.get("h")),
      label: q.get("preset")?.slice(0, 120) ?? undefined,
    };
    if (p.maxKb || p.width || p.height) {
      onLoad(p);
      setLabel(p.label ?? "Preset");
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return label;
}
