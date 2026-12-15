import Image from "next/image";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { getPublishedPartners } from "@/server/site/queries";

type Partner = Awaited<ReturnType<typeof getPublishedPartners>>[number];

/** Logo mitra: abu-abu → berwarna saat hover. Mitra tanpa logo ditampilkan sebagai nama. */
export function PartnersSection({ partners }: { partners: Partner[] }) {
  if (partners.length === 0) return null;
  return (
    <section id="mitra" aria-labelledby="mitra-title" className="scroll-mt-24 border-y border-border-subtle bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="mitra-title" eyebrow="Mitra" title="Bekerja sama dengan" tone="gold" align="center" />
        <ul className="reveal-items mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {partners.map((p) => {
            const content = p.logoUrl ? (
              <Image
                src={p.logoUrl}
                alt={p.name}
                width={200}
                height={80}
                className="h-12 w-auto max-w-full object-contain grayscale transition-[filter] duration-300 group-hover:grayscale-0 motion-reduce:grayscale-0"
              />
            ) : (
              <span className="text-center font-heading text-sm font-bold text-prakovi-navy">{p.name}</span>
            );
            const box = "group flex h-24 items-center justify-center rounded-card border border-border-subtle bg-white px-4";
            return (
              <li key={p.id}>
                {p.websiteUrl ? (
                  <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className={box + " hover:border-prakovi-navy"}>
                    {content}
                    <span className="sr-only"> (membuka situs mitra di tab baru)</span>
                  </a>
                ) : (
                  <div className={box}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
