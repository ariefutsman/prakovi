import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ApertureMark } from "@/components/site/Decor";
import { dateFormat, toAccent } from "@/lib/site-content";
import { cn } from "@/lib/cn";

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  coverAlt: string | null;
  publishedAt: Date | null;
  category: { name: string; accent: "MAGENTA" | "CYAN" | "GOLD" } | null;
};

/**
 * Kartu berita. featured = kartu besar (beranda); layout "row" = gambar di kiri (pendukung di beranda);
 * default = kartu vertikal untuk grid /berita.
 */
export function PostCard({
  post,
  featured = false,
  layout = "row",
  headingLevel = "h3",
  className,
}: {
  post: PostCardData;
  featured?: boolean;
  layout?: "row" | "column";
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;
  const row = !featured && layout === "row";
  const accent = post.category ? toAccent(post.category.accent) : "cyan";
  return (
    <Card as="article" accent={accent} className={cn("flex flex-col", row && "sm:flex-row", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-prakovi-canvas",
          row ? "aspect-[16/9] sm:aspect-auto sm:w-2/5" : "aspect-[16/9]",
        )}
      >
        {post.coverUrl ? (
          <Image
            src={post.coverUrl}
            alt={post.coverAlt ?? ""}
            fill
            sizes={featured ? "(min-width: 1024px) 700px, 100vw" : row ? "(min-width: 1024px) 200px, (min-width: 640px) 40vw, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
          />
        ) : (
          <div aria-hidden className="flex size-full items-center justify-center">
            <ApertureMark className={featured ? "size-32" : "size-16"} />
          </div>
        )}
      </div>
      <div className={cn("flex flex-1 flex-col", featured ? "p-7 sm:p-8" : "p-6")}>
        <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
          {post.category && <Badge tone={accent}>{post.category.name}</Badge>}
          {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{dateFormat.format(post.publishedAt)}</time>}
        </div>
        <Heading className={cn("mt-4 text-prakovi-navy", featured ? "text-2xl font-bold sm:text-3xl" : "text-card")}>
          {/* Tautan membentang ke seluruh kartu (::after) agar area klik luas, tetap satu tautan untuk pembaca layar. */}
          <Link href={`/berita/${post.slug}`} className="after:absolute after:inset-0 hover:text-prakovi-magenta-text">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && <p className={cn("mt-3 text-text-muted", featured ? "line-clamp-4" : "line-clamp-3")}>{post.excerpt}</p>}
      </div>
    </Card>
  );
}
