import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PrivacyNotice } from "@/components/privacy-notice";
import { FaqSection } from "@/components/faq-section";
import { ToolCard } from "@/components/tools/tool-card";
import { JsonLd } from "@/components/seo/json-ld";
import { AdSlot } from "@/components/ad-slot";
import { breadcrumbJsonLd, webApplicationJsonLd, type FaqEntry } from "@/lib/seo/json-ld";
import { getTool, toolHref } from "@/lib/tools";

interface ToolPageProps {
  slug: string;
  title: string;
  intro: string;
  children: React.ReactNode;
  steps: string[];
  about?: React.ReactNode;
  faq?: FaqEntry[];
}

export function ToolPage({ slug, title, intro, children, steps, about, faq }: ToolPageProps) {
  const tool = getTool(slug);
  const path = toolHref(slug);
  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-primary hover:underline">
              Home
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link href={"/tools/#" + tool.category + "-tools"} className="hover:text-primary hover:underline">
              {tool.category === "image" ? "Image tools" : "PDF tools"}
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="text-slate-700">
            {tool.shortName}
          </li>
        </ol>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg leading-8 text-slate-600">{intro}</p>
      </header>

      <div className="mt-8">{children}</div>
      <PrivacyNotice className="mt-6" />

      <AdSlot id={slug + "-below-tool"} />

      <div className="mt-14 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="how-title">
          <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
            How to use it
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-6 leading-7 text-slate-700">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {about && <div className="prose-content mt-6">{about}</div>}
        </section>
        <aside aria-labelledby="related-title">
          <h2 id="related-title" className="text-lg font-semibold">
            Related tools
          </h2>
          <ul className="mt-4 grid gap-3">
            {tool.related.map((r) => (
              <li key={r}>
                <ToolCard tool={getTool(r)} />
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {faq && faq.length > 0 && <FaqSection items={faq} />}

      <JsonLd data={webApplicationJsonLd({ name: tool.name, description: intro, path })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools/" },
          { name: tool.name, path },
        ])}
      />
    </Container>
  );
}
