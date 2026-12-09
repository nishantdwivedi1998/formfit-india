import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ToolInfo } from "@/lib/tools";
import { toolHref } from "@/lib/tools";

export function ToolCard({ tool, headingLevel = "h3" }: { tool: ToolInfo; headingLevel?: "h2" | "h3" }) {
  const Icon = tool.icon;
  const Heading = headingLevel;
  return (
    <Link
      href={toolHref(tool.slug)}
      className="group flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50/40"
    >
      <span className="inline-flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <Heading className="mt-4 font-semibold text-slate-900">{tool.name}</Heading>
      <p className="mt-1.5 flex-1 text-sm leading-6 text-muted-foreground">{tool.description}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
        Open tool <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
