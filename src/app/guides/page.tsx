import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Container } from "@/components/layout/container";
import { guides } from "@/lib/content/guides";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Guides – Prepare Photos, Signatures and PDFs for Online Forms",
  description:
    "Step-by-step guides for resizing photos to a KB limit, compressing signatures, combining photos into a PDF and reducing PDF size.",
  path: "/guides/",
});

export default function GuidesPage() {
  return (
    <Container className="py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Guides</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Short, practical guides for getting your files ready for online applications.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link
              href={"/guides/" + g.slug + "/"}
              className="group flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs hover:border-blue-300 hover:bg-blue-50/40"
            >
              <BookOpen className="size-5 text-primary" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">{g.title}</h2>
              <p className="mt-1 flex-1 text-sm leading-6 text-muted-foreground">{g.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Read guide <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
