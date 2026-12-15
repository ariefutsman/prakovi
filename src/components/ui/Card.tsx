import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type Accent = "magenta" | "cyan" | "gold";

const accentBg: Record<Accent, string> = {
  magenta: "bg-prakovi-magenta",
  cyan: "bg-prakovi-cyan",
  gold: "bg-prakovi-gold",
};

type CardProps = HTMLAttributes<HTMLElement> & {
  /** Warna garis aksen atas 4px yang muncul saat hover/fokus (signature detail design system 5B). */
  accent?: Accent;
  /** Tampilkan aksen terus-menerus (mis. kartu pilar). */
  accentAlways?: boolean;
  as?: "div" | "article" | "li" | "section";
};

/**
 * Kartu standar: latar putih, border halus, radius 8px, bayangan lembut.
 * Aksen atas memakai elemen absolut + scale-x sehingga tidak menggeser layout.
 */
export function Card({ accent, accentAlways = false, as: Tag = "div", className, children, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        "group/card relative overflow-hidden rounded-card border border-border-subtle bg-prakovi-surface shadow-card",
        className,
      )}
      {...props}
    >
      {accent && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-1 origin-left transition-transform duration-300 ease-out",
            accentBg[accent],
            accentAlways ? "scale-x-100" : "scale-x-0 group-hover/card:scale-x-100 group-focus-within/card:scale-x-100",
          )}
        />
      )}
      {children}
    </Tag>
  );
}
