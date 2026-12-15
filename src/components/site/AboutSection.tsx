import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/site/SectionHeading";
import { PillarIcon } from "@/components/site/PillarIcon";
import { BezierCurve } from "@/components/site/Decor";
import { lines, toAccent } from "@/lib/site-content";
import { toPillarIcon } from "@/lib/validators/content";
import type { getAboutWithPillars } from "@/server/site/queries";

type Data = Awaited<ReturnType<typeof getAboutWithPillars>>;

/** Tentang Kami & Visi Misi + 3 pilar (design system 6.4). */
export function AboutSection({ about, pillars }: Data) {
  const missions = lines(about?.mission);
  return (
    <section id="tentang" aria-labelledby="tentang-title" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading id="tentang-title" eyebrow="Tentang Kami" title="Rumah bersama praktisi komunikasi visual." tone="cyan" />
            {about?.history && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{about.history}</p>}
          </div>

          {(about?.vision || missions.length > 0) && (
            <div className="relative lg:col-span-6">
              <BezierCurve tone="text-prakovi-gold" className="absolute -right-6 -top-10 hidden h-24 w-64 sm:block" />
              <Card className="relative p-7 sm:p-9">
                {about?.vision && (
                  <>
                    <h3 className="text-eyebrow uppercase text-prakovi-magenta-text">Visi</h3>
                    <p className="mt-3 font-heading text-xl leading-snug font-bold text-prakovi-navy">{about.vision}</p>
                  </>
                )}
                {missions.length > 0 && (
                  <>
                    <h3 className="mt-8 text-eyebrow uppercase text-prakovi-cyan-text">Misi</h3>
                    <ol className="mt-4 space-y-3">
                      {missions.map((m, i) => (
                        <li key={i} className="flex gap-4">
                          <span
                            aria-hidden
                            className="mt-0.5 flex size-7 shrink-0 items-center justify-center border border-prakovi-navy font-heading text-xs font-bold text-prakovi-navy"
                          >
                            {i + 1}
                          </span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </Card>
            </div>
          )}
        </div>

        {pillars.length > 0 && (
          <div className="mt-20">
            <h3 className="text-center font-heading text-2xl font-bold text-prakovi-navy">Pilar utama</h3>
            <ul className="reveal-items mt-10 grid gap-6 md:grid-cols-3">
              {pillars.map((p) => {
                const accent = toAccent(p.accent);
                return (
                  <Card key={p.id} as="li" accent={accent} className="p-7">
                    <PillarIcon icon={toPillarIcon(p.icon)} accent={accent} />
                    <h4 className="mt-6 text-card">{p.title}</h4>
                    {p.description && <p className="mt-3 text-text-muted">{p.description}</p>}
                  </Card>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
