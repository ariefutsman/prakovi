import Image from "next/image";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ACCENT_BG, toAccent } from "@/lib/site-content";
import { BOARD_GROUPS, BOARD_GROUP_LABELS } from "@/lib/validators/content";
import type { getPublishedBoard } from "@/server/site/queries";
import { cn } from "@/lib/cn";

type Member = Awaited<ReturnType<typeof getPublishedBoard>>[number];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/**
 * Struktur Pengurus / Dewan Pakar (design system 6.6): foto grayscale → berwarna saat hover/fokus,
 * dengan bidang geometris warna aksen di belakangnya.
 */
export function BoardSection({ members }: { members: Member[] }) {
  if (members.length === 0) return null;
  const groups = BOARD_GROUPS.map((g) => ({ key: g, label: BOARD_GROUP_LABELS[g], items: members.filter((m) => m.group === g) })).filter(
    (g) => g.items.length > 0,
  );
  return (
    <section id="pengurus" aria-labelledby="pengurus-title" className="scroll-mt-24 border-y border-border-subtle bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="pengurus-title" eyebrow="Struktur Organisasi" title="Pengurus & dewan pakar" tone="cyan" />
        {groups.map((g) => (
          <div key={g.key} className="mt-12">
            {groups.length > 1 && <h3 className="font-heading text-lg font-bold text-prakovi-navy">{g.label}</h3>}
            <ul className="reveal-items mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {g.items.map((m) => (
                <li key={m.id} className="group">
                  <div className="relative px-2 pt-2">
                    <span
                      aria-hidden
                      className={cn(
                        "absolute right-0 top-0 h-3/4 w-3/4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1",
                        ACCENT_BG[toAccent(m.accent)],
                      )}
                      style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 70%)" }}
                    />
                    <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-prakovi-canvas">
                      {m.photoUrl ? (
                        <Image
                          src={m.photoUrl}
                          alt={m.photoAlt ?? `Foto ${m.name}`}
                          fill
                          sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
                          className="object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0 motion-reduce:grayscale-0"
                        />
                      ) : (
                        <span aria-hidden className="flex size-full items-center justify-center font-heading text-4xl font-extrabold text-prakovi-navy/25">
                          {initials(m.name)}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-4 font-heading text-base font-bold text-prakovi-navy">{m.name}</p>
                  <p className="text-sm text-text-muted">{m.position}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
