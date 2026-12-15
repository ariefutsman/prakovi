import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "inverse" | "outline-inverse";
export type ButtonSize = "sm" | "md" | "lg";

// Primer: hover ke magenta-text (#C62A37) agar teks putih 14px tetap lolos kontras (CLAUDE.md 4.3).
const variants: Record<ButtonVariant, string> = {
  primary: "bg-prakovi-navy text-white hover:bg-prakovi-magenta-text",
  secondary: "border-2 border-prakovi-navy text-prakovi-navy hover:bg-prakovi-navy hover:text-white",
  danger: "bg-prakovi-magenta-text text-white hover:bg-prakovi-navy",
  ghost: "text-prakovi-navy hover:bg-border-subtle",
  // Untuk latar navy (CTA penutup, footer): putih → emas saat hover.
  inverse: "bg-white text-prakovi-navy hover:bg-prakovi-gold focus-visible:outline-white",
  // Pasangan sekunder untuk latar navy: garis putih → isi putih saat hover.
  "outline-inverse": "border-2 border-white text-white hover:bg-white hover:text-prakovi-navy focus-visible:outline-white",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-sm",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-btn font-heading font-semibold transition-colors duration-200",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

type StyleProps = { variant?: ButtonVariant; size?: ButtonSize };

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & StyleProps;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

/** Tautan bergaya tombol (CTA navigasi). Pakai <Button> untuk aksi, <ButtonLink> untuk pindah halaman. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
