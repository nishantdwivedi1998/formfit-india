import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ToolCard } from "@/components/tools/tool-card";
import { JsonLd } from "@/components/seo/json-ld";
import { guides, getGuide } from "@/lib/content/guides";
import { getTool } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo/metadata";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({ title: guide.title, description: guide.description, path: "/guides/" + slug + "/", type: "article" });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const path = "/guides/" + slug + "/";

  return (
    <Container className="py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-primary hover:underline">
              Home
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link href="/guides/" className="hover:text-primary hover:underline">
              Guides
            </Link>
          </li>
        </ol>
      </nav>
      <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <article>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
          <p className="mt-3 text-lg text-slate-600">{guide.description}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Updated{" "}
            <time dateTime={guide.updated}>
              {new Date(guide.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </time>
          </p>
          <div className="prose-content mt-6">{guide.body}</div>
          <section aria-labelledby="limits-title" className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h2 id="limits-title" className="flex items-center gap-2 font-semibold text-amber-950">
              <TriangleAlert className="size-4" aria-hidden /> Important limitations
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-amber-950">
              {guide.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
              <li>Application requirements may change. Always verify the latest instructions on the official application portal.</li>
            </ul>
          </section>
        </article>
        <aside aria-labelledby="related-title">
          <h2 id="related-title" className="text-lg font-semibold">
            Tools for this guide
          </h2>
          <ul className="mt-4 grid gap-3">
            {guide.related.map((r) => (
              <li key={r}>
                <ToolCard tool={getTool(r)} />
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: guide.description,
          path,
          datePublished: guide.published,
          dateModified: guide.updated,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides/" },
          { name: guide.title, path },
        ])}
      />
    </Container>
  );
}
