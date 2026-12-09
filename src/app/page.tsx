import Link from "next/link";
import { ArrowRight, Download, MonitorSmartphone, ShieldCheck, SlidersHorizontal, Upload, UserX, Wrench, Workflow } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ToolCard } from "@/components/tools/tool-card";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import { AdSlot } from "@/components/ad-slot";
import { QuickStart } from "@/components/home/quick-start";
import { getTool, popularToolSlugs } from "@/lib/tools";
import { homeFaq } from "@/lib/content/home-faq";
import { pageMetadata } from "@/lib/seo/metadata";
import { webApplicationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/lib/site";

export const metadata = {
  ...pageMetadata({
    title: siteConfig.name + " – Resize & Compress Photos and PDFs for Online Forms",
    description: siteConfig.description,
    path: "/",
  }),
  title: { absolute: siteConfig.name + " – Resize & Compress Photos and PDFs for Online Forms" },
};

const steps = [
  { icon: Upload, title: "Upload your file", text: "Pick a photo, signature or PDF from your phone or computer." },
  { icon: SlidersHorizontal, title: "Choose your requirements", text: "Enter the size in KB, pixels or page settings your form asks for." },
  { icon: Download, title: "Download your ready-to-use file", text: "Check the preview and real file size, then save it." },
];

const reasons = [
  { icon: UserX, title: "No account required", text: "Open a tool and start. There is no sign-up or login." },
  { icon: Workflow, title: "Simple workflow", text: "Upload, set your requirements and download. Nothing else to learn." },
  { icon: ShieldCheck, title: "Processed in your browser", text: "Files are handled on your device and never uploaded to our server." },
  { icon: Wrench, title: "Ten useful tools", text: "Photos, signatures, format conversion and everyday PDF jobs in one place." },
  { icon: MonitorSmartphone, title: "Mobile-friendly", text: "Large touch targets and layouts that fit small screens." },
  {
    icon: ShieldCheck,
    title: "Privacy-conscious",
    text: "No file names or contents in analytics. Temporary data is cleared when you reset.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="border-b bg-gradient-to-b from-blue-50/70 to-white">
        <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-primary">{siteConfig.tagline}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Prepare Your Photos &amp; Documents for Online Forms
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Resize, compress, crop, and convert your files in seconds. Free, simple, and privacy-focused.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a href="#start">
                  Start Preparing Files <ArrowRight aria-hidden />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/tools/">Explore All Tools</Link>
              </Button>
            </div>
          </div>
          <div id="start" className="scroll-mt-24">
            <QuickStart />
          </div>
        </Container>
      </section>

      <Container>
        <section aria-labelledby="popular-title" className="mt-16">
          <h2 id="popular-title" className="text-2xl font-semibold tracking-tight">
            Popular tools
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularToolSlugs.map((slug) => (
              <li key={slug}>
                <ToolCard tool={getTool(slug)} />
              </li>
            ))}
          </ul>
        </section>

        <AdSlot id="home-mid" />

        <section aria-labelledby="how-title" className="mt-16">
          <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <step.icon className="size-5 text-primary" aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="why-title" className="mt-16">
          <h2 id="why-title" className="text-2xl font-semibold tracking-tight">
            Why FormFit India?
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((r) => (
              <li key={r.title} className="flex gap-3">
                <r.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h3 className="font-semibold">{r.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <FaqSection items={homeFaq} />
      </Container>

      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={webApplicationJsonLd({ name: siteConfig.name, description: siteConfig.description, path: "/" })} />
    </>
  );
}
