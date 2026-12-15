import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ACCENT_BG, toAccent } from "@/lib/site-content";
import type { getPublishedPrograms } from "@/server/site/queries";
import { cn } from "@/lib/cn";

type Program = Awaited<ReturnType<typeof getPublishedPrograms>>[number];

/** Program Unggulan, grid 3 kolom (design system 6.5). Urutan dan isi dari admin. */
export function ProgramsSection({ programs }: { programs: Program[] }) {
  if (programs.length === 0) return null;
  return (
    <section id="program" aria-labelledby="program-title" className="scroll-mt-24 border-y border-border-subtle bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="program-title"
          eyebrow="Program & Sertifikasi"
          title="Program unggulan"
          intro="Kegiatan yang dirancang untuk memperkuat kompetensi, perlindungan, dan jejaring praktisi."
        />
        <ul className="reveal-items mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((p, i) => {
            const accent = toAccent(p.accent);
            const text = p.summary ?? p.description;
            return (
              <Card key={p.id} as="li" accent={accent} className="flex flex-col">
                {p.imageUrl ? (
                  <div className="relative aspect-[16/10] bg-prakovi-canvas">
                    <Image
                      src={p.imageUrl}
                      alt={p.imageAlt ?? ""}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div aria-hidden className="relative h-28 overflow-hidden bg-prakovi-canvas">
                    <span className={cn("absolute -right-6 -top-10 size-32 rotate-12", ACCENT_BG[accent])} />
                    {/* Nomor urut murni dekoratif: lewat CSS content agar tidak terbaca sebagai teks. */}
                    <span
                      data-n={String(i + 1).padStart(2, "0")}
                      className="absolute bottom-5 left-7 font-heading text-5xl font-extrabold text-prakovi-navy/10 before:content-[attr(data-n)]"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="text-card">{p.title}</h3>
                  {text && <p className="mt-3 line-clamp-5 whitespace-pre-line text-text-muted">{text}</p>}
                </div>
              </Card>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
