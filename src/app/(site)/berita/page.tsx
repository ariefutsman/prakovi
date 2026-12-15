import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { SitePageHeader } from "@/components/site/PageHeader";
import { Pagination } from "@/components/site/Pagination";
import { PostCard } from "@/components/site/PostCard";
import { SLUG_PATTERN } from "@/lib/slug";
import { cn } from "@/lib/cn";
import { listPublicPostCategories, listPublishedPosts } from "@/server/site/queries";

export const metadata: Metadata = {
  title: "Berita & Wawasan",
  description: "Kabar kegiatan, wawasan, dan informasi terbaru dari PRAKOVI.",
  alternates: { canonical: "/berita" },
};

const paramsSchema = z.object({
  kategori: z.string().regex(SLUG_PATTERN).max(120).optional().catch(undefined),
  halaman: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export default function NewsIndexPage({ searchParams }: PageProps<"/berita">) {
  return (
    <>
      <SitePageHeader eyebrow="Berita & Wawasan" title="Kabar terbaru dari PRAKOVI" intro="Kegiatan, wawasan, dan informasi seputar ekosistem komunikasi visual." />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Suspense fallback={<NewsSkeleton />}>
          {searchParams.then((sp) => (
            <NewsList {...paramsSchema.parse(sp)} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

async function NewsList({ kategori, halaman }: z.infer<typeof paramsSchema>) {
  const [categories, { items, page, pageCount }] = await Promise.all([
    listPublicPostCategories(),
    listPublishedPosts({ categorySlug: kategori, page: halaman }),
  ]);
  const active = categories.find((c) => c.slug === kategori);
  const href = (p: number, slug = kategori) => {
    const qs = new URLSearchParams({ ...(slug ? { kategori: slug } : {}), ...(p > 1 ? { halaman: String(p) } : {}) }).toString();
    return qs ? `/berita?${qs}` : "/berita";
  };
  const chip = "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors";

  return (
    <>
      {categories.length > 0 && (
        <nav aria-label="Kategori berita" className="mb-10 flex flex-wrap gap-2">
          <Link
            href="/berita"
            aria-current={!kategori ? "page" : undefined}
            className={cn(chip, !kategori ? "border-prakovi-navy bg-prakovi-navy text-white" : "border-border-subtle bg-white text-prakovi-navy hover:border-prakovi-navy")}
          >
            Semua
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={href(1, c.slug)}
              aria-current={c.slug === kategori ? "page" : undefined}
              className={cn(
                chip,
                c.slug === kategori ? "border-prakovi-navy bg-prakovi-navy text-white" : "border-border-subtle bg-white text-prakovi-navy hover:border-prakovi-navy",
              )}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-subtle bg-white p-10 text-center">
          <p className="font-heading text-lg font-bold text-prakovi-navy">
            {kategori && !active ? "Kategori tidak ditemukan." : page > 1 ? "Halaman ini kosong." : "Belum ada berita yang terbit."}
          </p>
          {(kategori || page > 1) && (
            <Link href="/berita" className="mt-3 inline-block text-sm font-semibold text-prakovi-magenta-text underline">
              Lihat semua berita
            </Link>
          )}
        </div>
      ) : (
        <>
          <h2 className="sr-only">{active ? `Berita kategori ${active.name}` : "Semua berita"}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.id} className="flex">
                <PostCard post={p} layout="column" className="w-full" />
              </li>
            ))}
          </ul>
          <Pagination page={page} pageCount={pageCount} href={(p) => href(p)} />
        </>
      )}
    </>
  );
}

function NewsSkeleton() {
  return (
    <div aria-hidden className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-80 animate-pulse rounded-card border border-border-subtle bg-white motion-reduce:animate-none" />
      ))}
    </div>
  );
}
