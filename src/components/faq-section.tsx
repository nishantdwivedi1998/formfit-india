import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd, type FaqEntry } from "@/lib/seo/json-ld";

export function FaqSection({
  items,
  title = "Frequently asked questions",
  withSchema = true,
  id = "faq",
}: {
  items: FaqEntry[];
  title?: string;
  withSchema?: boolean;
  id?: string;
}) {
  return (
    <section aria-labelledby={id + "-title"} className="mt-14">
      <h2 id={id + "-title"} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <Accordion type="multiple" className="mt-4 rounded-xl border bg-card px-5">
        {items.map((item, i) => (
          <AccordionItem key={item.q} value={"q" + i} className="last:border-b-0">
            <AccordionTrigger>{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {withSchema && <JsonLd data={faqJsonLd(items)} />}
    </section>
  );
}
