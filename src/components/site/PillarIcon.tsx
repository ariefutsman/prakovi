import type { ReactNode } from "react";
import type { PillarIcon as PillarIconKey } from "@/lib/validators/content";
import type { Accent } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

/*
 * Ikon vektor geometris kustom untuk pilar (CLAUDE.md: lucide + ikon kustom untuk 3 pilar).
 * Gaya: garis navy 2px di atas bidang aksen yang digeser, dengan node anchor kecil, seperti objek terpilih di software vektor.
 */

const ACCENT_FILL: Record<Accent, string> = {
  magenta: "fill-prakovi-magenta",
  cyan: "fill-prakovi-cyan",
  gold: "fill-prakovi-gold",
};

const SHAPES: Record<PillarIconKey, { plate: ReactNode; lines: ReactNode }> = {
  shield: {
    plate: <path d="M24 10 40 16v12c0 9-7 15-16 18Z" />,
    lines: (
      <>
        <path d="M24 6 40 12v14c0 10-7 17-16 20C15 43 8 36 8 26V12Z" />
        <path d="m17 25 5 5 9-10" />
      </>
    ),
  },
  badge: {
    plate: <polygon points="24,6 40,15 40,33 24,42" />,
    lines: (
      <>
        <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" />
        <path d="m17 24 5 5 9-10" />
      </>
    ),
  },
  network: {
    plate: <rect x="28" y="28" width="14" height="14" />,
    lines: (
      <>
        <path d="M14 14 34 14M14 14 14 34M34 14 34 34M14 34 34 34M14 14 34 34" />
        <rect x="9" y="9" width="10" height="10" fill="white" />
        <rect x="29" y="9" width="10" height="10" fill="white" />
        <rect x="9" y="29" width="10" height="10" fill="white" />
        <rect x="29" y="29" width="10" height="10" fill="white" />
      </>
    ),
  },
  megaphone: {
    plate: <polygon points="10,18 30,8 30,40 10,30" />,
    lines: (
      <>
        <path d="M8 18h8l18-10v32L16 30H8Z" />
        <path d="M16 30l3 10h6l-2-8" />
        <path d="M40 18c2 2 2 10 0 12" />
      </>
    ),
  },
  pen: {
    plate: <polygon points="24,8 36,26 24,40 12,26" />,
    lines: (
      <>
        <path d="M24 4 38 26 24 44 10 26Z" />
        <path d="M24 26v18" />
        <circle cx="24" cy="24" r="3" fill="white" />
      </>
    ),
  },
  aperture: {
    plate: <polygon points="24,8 38,16 38,32 24,24" />,
    lines: (
      <>
        <circle cx="24" cy="24" r="18" />
        <path d="M24 6 30 24M40 16 24 24M40 32 18 24M24 42 18 24M8 32 24 24M8 16 30 24" />
      </>
    ),
  },
};

export function PillarIcon({ icon, accent, className }: { icon: PillarIconKey; accent: Accent; className?: string }) {
  const shape = SHAPES[icon];
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 48 48" className={cn("size-12 shrink-0", className)}>
      <g className={ACCENT_FILL[accent]} transform="translate(3 3)">
        {shape.plate}
      </g>
      <g fill="none" stroke="#14213D" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
        {shape.lines}
      </g>
    </svg>
  );
}
