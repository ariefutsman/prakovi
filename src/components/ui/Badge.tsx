import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "magenta" | "cyan" | "gold" | "navy" | "neutral";

/*
 * Kontras (CLAUDE.md 4.3): teks badge berukuran kecil, jadi latar solid memakai varian gelap
 * (*-text) agar teks putih ≥ 4.5:1. Emas memakai teks navy (≈7.9:1).
 */
const solid: Record<BadgeTone, string> = {
  magenta: "bg-prakovi-magenta-text text-white",
  cyan: "bg-prakovi-cyan-text text-white",
  gold: "bg-prakovi-gold text-prakovi-navy",
  navy: "bg-prakovi-navy text-white",
  neutral: "bg-border-subtle text-text-body",
};

const soft: Record<BadgeTone, string> = {
  magenta: "bg-prakovi-magenta/5 text-prakovi-magenta-text", // ≈4.96:1 di canvas
  cyan: "bg-prakovi-cyan/5 text-prakovi-cyan-text", // ≈4.69:1 (10% = 4.45, gagal AA)
  gold: "bg-prakovi-gold/15 text-prakovi-gold-text", // ≈5.68:1
  navy: "bg-prakovi-navy/10 text-prakovi-navy",
  neutral: "bg-prakovi-canvas text-text-muted ring-1 ring-inset ring-border-subtle",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone; variant?: "solid" | "soft" };

export function Badge({ tone = "navy", variant = "solid", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variant === "solid" ? solid[tone] : soft[tone],
        className,
      )}
      {...props}
    />
  );
}
