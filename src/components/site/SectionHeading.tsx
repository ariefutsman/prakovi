import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Warna eyebrow (teks kecil → varian gelap, CLAUDE.md 4.3). */
  tone?: "magenta" | "cyan" | "gold";
  align?: "left" | "center";
  className?: string;
  action?: ReactNode;
};

const EYEBROW = {
  magenta: "text-prakovi-magenta-text",
  cyan: "text-prakovi-cyan-text",
  gold: "text-prakovi-gold-text",
} as const;

/** Judul section: eyebrow + h2 + paragraf pengantar, dengan node anchor kecil sebelum eyebrow. */
export function SectionHeading({ id, eyebrow, title, intro, tone = "magenta", align = "left", className, action }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <p className={cn("flex items-center gap-2 text-eyebrow uppercase", EYEBROW[tone], align === "center" && "justify-center")}>
          <span aria-hidden className="size-2 border border-current bg-white" />
          {eyebrow}
        </p>
        <h2 id={id} className="mt-3 text-3xl leading-tight font-bold sm:text-section">
          {title}
        </h2>
        {intro && <div className="mt-4 text-text-muted">{intro}</div>}
      </div>
      {action}
    </div>
  );
}
