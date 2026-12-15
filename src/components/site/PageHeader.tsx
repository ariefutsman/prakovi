import type { ReactNode } from "react";
import { BezierCurve } from "@/components/site/Decor";

/** Header halaman dalam (/berita, /karya, /direktori): satu h1 per halaman + motif bezier. */
export function SitePageHeader({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-border-subtle bg-canvas-grid">
      <BezierCurve
        tone="text-prakovi-cyan"
        className="absolute -right-16 top-4 hidden h-40 w-xl opacity-60 md:block"
        points={[
          [8, 170],
          [150, 180],
          [190, 20],
          [392, 24],
        ]}
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-20">
        <p className="flex items-center gap-2 text-eyebrow uppercase text-prakovi-magenta-text">
          <span aria-hidden className="size-2 border border-current bg-white" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-tight font-extrabold text-balance sm:text-hero">{title}</h1>
        {intro && <div className="mt-5 max-w-2xl text-lg text-text-muted">{intro}</div>}
        {children}
      </div>
    </header>
  );
}
