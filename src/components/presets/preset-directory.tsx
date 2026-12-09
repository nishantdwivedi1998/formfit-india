"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, ExternalLink, Info, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup } from "@/components/tools/parts";
import { presets, presetToolHref, type FileSpec, type Preset } from "@/lib/presets";

const categories = ["All", "Banking", "Government jobs", "Entrance exams", "General"] as const;
type Category = (typeof categories)[number];

function sizeText(s: FileSpec) {
  if (s.minKb && s.maxKb) return s.minKb + "–" + s.maxKb + " KB";
  if (s.maxKb) return "up to " + s.maxKb + " KB";
  return "—";
}

export function PresetDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return presets.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return [p.name, p.category, ...p.files.map((f) => f.label), ...p.notes].join(" ").toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label="Search presets"
            placeholder="Search, e.g. IBPS, UPSC, JEE, signature"
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <ToggleGroup label="Category" value={category} onChange={setCategory} options={categories.map((c) => ({ value: c, label: c }))} />
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {results.length} preset{results.length === 1 ? "" : "s"}
      </p>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No presets match “{query}”. Use the{" "}
          <Link href="/tools/image-to-kb/" className="font-medium text-primary underline">
            Exact KB tool
          </Link>{" "}
          with your own numbers.
        </div>
      ) : (
        <ul className="grid gap-5">
          {results.map((p) => (
            <li key={p.id} id={p.id} className="scroll-mt-24">
              <PresetCard preset={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PresetCard({ preset }: { preset: Preset }) {
  return (
    <article className="rounded-xl border bg-card p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{preset.name}</h2>
          <p className="text-sm text-muted-foreground">{preset.category}</p>
        </div>
        {preset.verified ? (
          <Badge variant="success">
            <BadgeCheck className="size-3.5" aria-hidden /> From official notice
          </Badge>
        ) : (
          <Badge variant="warning">
            <Info className="size-3.5" aria-hidden /> General preparation preset
          </Badge>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="py-2 pr-3 font-medium">
                File
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Dimensions
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                File size
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Format
              </th>
              <th scope="col" className="py-2 font-medium">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {preset.files.map((f) => (
              <tr key={f.label} className="border-b last:border-0">
                <th scope="row" className="py-2.5 pr-3 font-medium">
                  {f.label}
                </th>
                <td className="py-2.5 pr-3">
                  {f.dimensionNote ?? (f.width && f.height ? f.width + " × " + f.height + " px" : "Not specified")}
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap">{sizeText(f)}</td>
                <td className="py-2.5 pr-3">{f.formats}</td>
                <td className="py-2.5 text-right">
                  <Link
                    href={presetToolHref(preset, f)}
                    className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-primary hover:underline"
                  >
                    Prepare <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {preset.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-1 border-t pt-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        {preset.source ? (
          <a
            href={preset.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            Source: {preset.source.title} <ExternalLink className="size-3" aria-hidden />
          </a>
        ) : (
          <span>Not based on an official notice.</span>
        )}
        {preset.lastVerified && (
          <span>
            Last checked: {new Date(preset.lastVerified).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </span>
        )}
      </div>
    </article>
  );
}
