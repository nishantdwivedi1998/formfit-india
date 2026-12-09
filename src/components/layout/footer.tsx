import Link from "next/link";
import { Container } from "@/components/layout/container";
import { LogoMark } from "@/components/layout/logo";
import { footerLinks } from "@/components/layout/nav-links";
import { tools, toolHref } from "@/lib/tools";
import { siteConfig } from "@/lib/site";

export function Footer() {
  const imageTools = tools.filter((t) => t.category === "image");
  const pdfTools = tools.filter((t) => t.category === "pdf");

  return (
    <footer className="mt-20 border-t bg-muted">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            <LogoMark className="size-7" /> {siteConfig.name}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{siteConfig.tagline}</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Files are processed in your browser. FormFit India is an independent project and is not affiliated with any
            government body, exam board or university.
          </p>
        </div>
        <FooterColumn title="Image tools" links={imageTools.map((t) => ({ href: toolHref(t.slug), label: t.shortName }))} />
        <FooterColumn title="PDF tools" links={pdfTools.map((t) => ({ href: toolHref(t.slug), label: t.shortName }))} />
        <FooterColumn title="FormFit India" links={footerLinks} />
      </Container>
      <div className="border-t">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}</p>
          <p>
            Always check the latest instructions on the official application portal before you upload.
          </p>
        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-slate-600 hover:text-primary hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
