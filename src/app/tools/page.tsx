import { Container } from "@/components/layout/container";
import { ToolCard } from "@/components/tools/tool-card";
import { pageMetadata } from "@/lib/seo/metadata";
import { tools } from "@/lib/tools";

export const metadata = pageMetadata({
  title: "All Image and PDF Tools",
  description:
    "Every FormFit India tool in one place: compress images to a KB limit, resize photos and signatures, convert formats, and merge, split, compress or convert PDFs.",
  path: "/tools/",
});

export default function ToolsIndexPage() {
  const groups = [
    {
      id: "image-tools",
      title: "Image tools",
      intro: "For photographs, signatures and scanned images.",
      items: tools.filter((t) => t.category === "image"),
    },
    {
      id: "pdf-tools",
      title: "PDF tools",
      intro: "For certificates, mark sheets and other documents.",
      items: tools.filter((t) => t.category === "pdf"),
    },
  ];
  return (
    <Container className="py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">All tools</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Free tools that run in your browser. Pick what you need to do with your file.
      </p>
      {groups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={g.id + "-title"} className="mt-12 scroll-mt-24">
          <h2 id={g.id + "-title"} className="text-2xl font-semibold tracking-tight">
            {g.title}
          </h2>
          <p className="mt-1 text-muted-foreground">{g.intro}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((tool) => (
              <li key={tool.slug}>
                <ToolCard tool={tool} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Container>
  );
}
