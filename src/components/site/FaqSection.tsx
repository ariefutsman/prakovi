import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { getPublishedFaqs } from "@/server/site/queries";

type Faq = Awaited<ReturnType<typeof getPublishedFaqs>>[number];

/** FAQ memakai <details>/<summary> bawaan: aksesibel dengan keyboard dan pembaca layar tanpa JavaScript. */
export function FaqSection({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <SectionHeading id="faq-title" eyebrow="FAQ" title="Pertanyaan yang sering diajukan" tone="cyan" />
        </div>
        <div className="divide-y divide-border-subtle border-y border-border-subtle lg:col-span-8">
          {faqs.map((f) => (
            <details key={f.id} className="group">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 font-heading text-base font-bold text-prakovi-navy marker:hidden [&::-webkit-details-marker]:hidden">
                {f.question}
                <Plus aria-hidden className="mt-0.5 size-5 shrink-0 text-prakovi-magenta transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="whitespace-pre-line pb-6 pr-10 text-text-body">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
