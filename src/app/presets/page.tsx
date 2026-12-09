import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PresetDirectory } from "@/components/presets/preset-directory";
import { FaqSection } from "@/components/faq-section";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Exam Photo & Signature Size Presets – IBPS, UPSC, JEE, SSC",
  description:
    "Photo, signature and document upload sizes for IBPS PO, UPSC, JEE Main and SSC CGL, taken from official notifications with source links. Open a preset in the right tool.",
  path: "/presets/",
});

const faq = [
  {
    q: "Where do these numbers come from?",
    a: "Each verified preset links to the official notification or instruction document it was taken from, with the date it was last checked. General presets are marked clearly and are only starting points.",
  },
  {
    q: "My exam isn't listed. What should I do?",
    a: "Open the Exact KB compressor or Signature Resizer and type the dimensions and size limits from your notification. They work for any requirement.",
  },
  {
    q: "Is FormFit India linked to these exam bodies?",
    a: "No. FormFit India is an independent tool and is not affiliated with IBPS, UPSC, NTA, SSC or any government body.",
  },
];

export default function PresetsPage() {
  return (
    <Container className="py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Exam and application presets</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Upload requirements for common exams, with links to the official source. Pick a file and press Prepare to open the right tool with
        the numbers filled in.
      </p>
      <div role="note" className="mt-6 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          <strong>Application requirements may change. Always verify the latest instructions on the official application portal.</strong>{" "}
          Presets show what the linked notice said when we last checked it. We aren&apos;t affiliated with any exam body.
        </p>
      </div>
      <div className="mt-8">
        <PresetDirectory />
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Have a different requirement? Use the{" "}
        <Link href="/tools/image-to-kb/" className="font-medium text-primary underline">
          Exact KB compressor
        </Link>{" "}
        or the{" "}
        <Link href="/tools/signature-resizer/" className="font-medium text-primary underline">
          Signature Resizer
        </Link>{" "}
        with your own numbers.
      </p>
      <FaqSection items={faq} />
    </Container>
  );
}
