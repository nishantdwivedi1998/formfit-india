"use client";

import { CircleAlert, CircleCheck, Clock, Download, LoaderCircle, RotateCw, Trash2, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";

export type ItemStatus = "queued" | "processing" | "done" | "error" | "cancelled";

export interface BatchItemView {
  id: string;
  name: string;
  size: number;
  status: ItemStatus;
  outputSize?: number;
  error?: string;
  thumb?: React.ReactNode;
}

const statusText: Record<ItemStatus, string> = {
  queued: "Waiting",
  processing: "Processing",
  done: "Done",
  error: "Failed",
  cancelled: "Cancelled",
};

function StatusIcon({ status }: { status: ItemStatus }) {
  const cls = "size-4 shrink-0";
  if (status === "done") return <CircleCheck className={cls + " text-green-700"} aria-hidden />;
  if (status === "error") return <CircleAlert className={cls + " text-destructive"} aria-hidden />;
  if (status === "processing") return <LoaderCircle className={cls + " animate-spin text-primary"} aria-hidden />;
  if (status === "cancelled") return <Ban className={cls + " text-muted-foreground"} aria-hidden />;
  return <Clock className={cls + " text-muted-foreground"} aria-hidden />;
}

export function BatchList({
  items,
  onRemove,
  onRetry,
  onDownload,
  busy,
}: {
  items: BatchItemView[];
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onDownload: (id: string) => void;
  busy: boolean;
}) {
  return (
    <ul className="divide-y rounded-lg border" aria-label="Files">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
          {item.thumb}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={item.name}>
              {item.name}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <StatusIcon status={item.status} />
              <span>{statusText[item.status]}</span>
              <span aria-hidden>·</span>
              <span>
                {formatBytes(item.size)}
                {item.outputSize !== undefined && " → " + formatBytes(item.outputSize)}
              </span>
            </p>
            {item.error && <p className="mt-1 text-xs text-destructive">{item.error}</p>}
          </div>
          <div className="flex items-center gap-1">
            {item.status === "done" && (
              <Button size="sm" variant="secondary" onClick={() => onDownload(item.id)}>
                <Download aria-hidden /> Download
              </Button>
            )}
            {(item.status === "error" || item.status === "cancelled") && !busy && (
              <Button size="sm" variant="outline" onClick={() => onRetry(item.id)}>
                <RotateCw aria-hidden /> Retry
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              aria-label={"Remove " + item.name}
              disabled={busy && item.status === "processing"}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
