import { Container } from "@/components/layout/container";
import { FaqSection } from "@/components/faq-section";
import { homeFaq } from "@/lib/content/home-faq";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description: "Answers about file types, size limits, exact KB compression, PDF compression, privacy and using FormFit India on a phone.",
  path: "/faq/",
});

const more = [
  { q: "Do I need to create an account?", a: "No. Every tool works without signing up or logging in." },
  {
    q: "Does it work offline?",
    a: "Once a tool page has loaded, processing happens on your device. A connection is still needed to open pages the first time.",
  },
  {
    q: "Which browsers are supported?",
    a: "Recent versions of Chrome, Edge, Firefox and Safari on desktop and mobile. Some older browsers can't create WebP files; JPG and PNG work everywhere.",
  },
  {
    q: "Can I process password-protected PDFs?",
    a: "No. Remove the password using the program that created the PDF, then try again. The tools detect protected files and tell you.",
  },
  {
    q: "Why is a 1 KB = 1024 bytes?",
    a: "That's how most operating systems and upload forms count file sizes. If you're unsure how a portal counts, keep the 2% safety margin on in the Exact KB tool.",
  },
];

export default function FaqPage() {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h1>
      <FaqSection items={[...homeFaq, ...more]} title="General" />
    </Container>
  );
}
