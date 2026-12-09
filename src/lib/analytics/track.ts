import { analyticsEnabled } from "@/lib/analytics/config";

export type AnalyticsEvent =
  | "tool_opened"
  | "file_selected"
  | "processing_started"
  | "processing_completed"
  | "processing_failed"
  | "download_clicked";

interface GoatCounter {
  count?: (vars: { path: string; title?: string; event?: boolean }) => void;
}

/**
 * Records a usage event like "pdf-merge/processing_completed".
 * Never pass file names, sizes tied to a person, or any file content here.
 * Failures are swallowed so analytics can never break a tool.
 */
export function track(tool: string, event: AnalyticsEvent): void {
  if (!analyticsEnabled || typeof window === "undefined") return;
  try {
    const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
    gc?.count?.({ path: tool + "/" + event, title: event, event: true });
  } catch {
    // ignore
  }
}
