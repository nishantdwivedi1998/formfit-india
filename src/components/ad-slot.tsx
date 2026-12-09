import { adsEnabled } from "@/lib/ads";
import { cn } from "@/lib/utils";

/**
 * A reserved space for a future ad unit. Renders nothing while ads are disabled.
 * Keep slots away from upload controls and download buttons.
 */
export function AdSlot({ id, className }: { id: string; className?: string }) {
  if (!adsEnabled) return null;
  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={id}
      className={cn(
        "my-10 flex min-h-[100px] items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground",
        className,
      )}
    >
      Advertisement
    </aside>
  );
}
