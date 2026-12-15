import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Paginasi publik berbasis tautan (bisa dirayapi mesin pencari). */
export function Pagination({ page, pageCount, href }: { page: number; pageCount: number; href: (page: number) => string }) {
  if (pageCount <= 1) return null;
  // Tampilkan halaman pertama, terakhir, dan ±1 di sekitar halaman aktif.
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1);
  const item = "inline-flex size-10 items-center justify-center rounded-btn text-sm font-semibold";
  return (
    <nav aria-label="Halaman" className="mt-12 flex items-center justify-center gap-1">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(item, "text-prakovi-navy hover:bg-border-subtle")} rel="prev">
          <ChevronLeft aria-hidden className="size-5" />
          <span className="sr-only">Halaman sebelumnya</span>
        </Link>
      ) : (
        <span className={cn(item, "text-text-muted/50")} aria-hidden>
          <ChevronLeft className="size-5" />
        </span>
      )}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - pages[i - 1]! > 1 && (
            <span aria-hidden className="px-1 text-text-muted">
              …
            </span>
          )}
          <Link
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page ? "bg-prakovi-navy text-white" : "text-prakovi-navy hover:bg-border-subtle")}
          >
            <span className="sr-only">Halaman </span>
            {p}
          </Link>
        </span>
      ))}
      {page < pageCount ? (
        <Link href={href(page + 1)} className={cn(item, "text-prakovi-navy hover:bg-border-subtle")} rel="next">
          <ChevronRight aria-hidden className="size-5" />
          <span className="sr-only">Halaman berikutnya</span>
        </Link>
      ) : (
        <span className={cn(item, "text-text-muted/50")} aria-hidden>
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  );
}
