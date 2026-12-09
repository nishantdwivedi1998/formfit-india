"use client";

import { CircleAlert, CircleCheck, Download, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { cn, formatBytes } from "@/lib/utils";
import { downloadBlob } from "@/lib/download";
import { track } from "@/lib/analytics/track";
import { useObjectUrl } from "@/hooks/use-object-url";

export function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-xs", className)}>
      {title && <h2 className="mb-4 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs leading-5 text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function FileFacts({
  name,
  size,
  width,
  height,
  type,
}: {
  name: string;
  size: number;
  width?: number;
  height?: number;
  type?: string;
}) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <dt className="text-muted-foreground">File</dt>
        <dd className="truncate font-medium" title={name}>
          {name}
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Size</dt>
        <dd className="font-medium">{formatBytes(size)}</dd>
      </div>
      {width !== undefined && height !== undefined && (
        <div>
          <dt className="text-muted-foreground">Dimensions</dt>
          <dd className="font-medium">
            {width} × {height} px
          </dd>
        </div>
      )}
      {type && (
        <div>
          <dt className="text-muted-foreground">Type</dt>
          <dd className="font-medium">{type}</dd>
        </div>
      )}
    </dl>
  );
}

export function ImagePreview({ blob, alt, className }: { blob: Blob | null; alt: string; className?: string }) {
  const url = useObjectUrl(blob);
  return (
    <div className={cn("bg-checker flex min-h-40 items-center justify-center overflow-hidden rounded-lg border", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="max-h-80 w-auto max-w-full object-contain" />
      ) : (
        <span className="p-6 text-sm text-muted-foreground">No preview yet</span>
      )}
    </div>
  );
}

export function ProcessingStatus({ label, value }: { label: string; value?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-2 rounded-lg border bg-blue-50/50 p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden /> {label}
      </p>
      {value !== undefined && <Progress value={value} aria-label={label} />}
    </div>
  );
}

export function ErrorState({ message, onReset }: { message: string; onReset?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex gap-2">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          <strong className="font-semibold">Error: </strong>
          {message}
        </span>
      </p>
      {onReset && (
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw aria-hidden /> Start again
        </Button>
      )}
    </div>
  );
}

export function Notice({ tone, children }: { tone: "success" | "warning" | "info"; children: React.ReactNode }) {
  const Icon = tone === "success" ? CircleCheck : tone === "warning" ? TriangleAlert : CircleAlert;
  return (
    <div
      role="status"
      className={cn(
        "flex gap-2 rounded-lg border p-3 text-sm",
        tone === "success" && "border-green-200 bg-green-50 text-green-900",
        tone === "warning" && "border-amber-200 bg-amber-50 text-amber-950",
        tone === "info" && "border-blue-200 bg-blue-50 text-blue-950",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function DownloadButton({
  blob,
  filename,
  tool,
  label = "Download",
  className,
  size,
}: {
  blob: Blob;
  filename: string;
  tool: string;
  label?: string;
  className?: string;
  size?: "default" | "lg" | "sm";
}) {
  return (
    <Button
      className={className}
      size={size ?? "lg"}
      onClick={() => {
        downloadBlob(blob, filename);
        track(tool, "download_clicked");
      }}
    >
      <Download aria-hidden /> {label}
    </Button>
  );
}

export function SizeComparison({ before, after }: { before: number; after: number }) {
  const diff = before > 0 ? Math.round(((before - after) / before) * 100) : 0;
  return (
    <dl className="grid grid-cols-3 gap-3 text-center text-sm">
      <div className="rounded-lg bg-muted p-3">
        <dt className="text-muted-foreground">Original</dt>
        <dd className="mt-1 text-base font-semibold">{formatBytes(before)}</dd>
      </div>
      <div className="rounded-lg bg-muted p-3">
        <dt className="text-muted-foreground">Output</dt>
        <dd className="mt-1 text-base font-semibold" data-testid="output-size">
          {formatBytes(after)}
        </dd>
      </div>
      <div className="rounded-lg bg-muted p-3">
        <dt className="text-muted-foreground">{diff >= 0 ? "Smaller by" : "Larger by"}</dt>
        <dd className={cn("mt-1 text-base font-semibold", diff >= 0 ? "text-green-700" : "text-amber-700")}>{Math.abs(diff)}%</dd>
      </div>
    </dl>
  );
}

export function ToggleGroup<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-10 rounded-md border px-3 text-sm font-medium transition-colors disabled:opacity-40",
            value === o.value ? "border-primary bg-primary text-white" : "bg-background hover:bg-muted",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function BackgroundPicker({ value, onChange, reason }: { value: string; onChange: (v: string) => void; reason: string }) {
  const swatches = [
    { color: "#ffffff", name: "White" },
    { color: "#000000", name: "Black" },
    { color: "#dbeafe", name: "Light blue" },
  ];
  return (
    <fieldset className="rounded-lg border border-amber-200 bg-amber-50 p-3">
      <legend className="px-1 text-sm font-medium text-amber-950">Background colour</legend>
      <p className="text-xs leading-5 text-amber-950">{reason}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {swatches.map((s) => (
          <button
            key={s.color}
            type="button"
            aria-pressed={value === s.color}
            onClick={() => onChange(s.color)}
            className={cn(
              "flex h-9 items-center gap-2 rounded-md border bg-white px-2 text-sm",
              value === s.color && "ring-2 ring-primary",
            )}
          >
            <span className="size-5 rounded border" style={{ background: s.color }} aria-hidden /> {s.name}
          </button>
        ))}
        <label className="flex h-9 items-center gap-2 rounded-md border bg-white px-2 text-sm">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="size-6 cursor-pointer border-0 bg-transparent p-0"
          />
          Custom
        </label>
      </div>
    </fieldset>
  );
}
