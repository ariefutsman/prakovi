import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type AnchorFrameProps = HTMLAttributes<HTMLDivElement> & {
  /** Jarak bingkai ke konten. "none" = bingkai menempel konten. */
  inset?: "none" | "sm" | "md";
  /** Bingkai putih untuk latar gelap. */
  tone?: "navy" | "white";
};

const insets = { none: "p-0", sm: "p-2", md: "p-4" } as const;

const CORNERS = ["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"];

/**
 * Vector Anchor Frame (design system 5C): garis tipis 1px dengan 4 node 8×8px di sudut,
 * menyerupai bounding box seleksi di Illustrator/Figma. Elemen dekoratif disembunyikan dari pembaca layar.
 */
export function AnchorFrame({ inset = "sm", tone = "navy", className, children, ...props }: AnchorFrameProps) {
  const line = tone === "navy" ? "border-prakovi-navy" : "border-white";
  const node = tone === "navy" ? "border-prakovi-navy bg-white" : "border-white bg-prakovi-navy";
  return (
    <div className={cn("relative border", line, insets[inset], className)} {...props}>
      {CORNERS.map((pos) => (
        <span key={pos} aria-hidden className={cn("pointer-events-none absolute z-10 size-2 border", node, pos)} />
      ))}
      {children}
    </div>
  );
}
