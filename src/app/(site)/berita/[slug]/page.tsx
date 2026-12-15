import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { absoluteUrl } from "@/lib/site-url";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AnchorFrame } from "@/components/ui/AnchorFrame";
import { Badge } from "@/components/ui/Badge";
import { PostCard } from "@/components/site/PostCard";
import { dateFormat, toAccent } from "@/lib/site-content";
import { getPublishedPostBySlug, getSiteSettings, listRecentPostSlugs, listRelatedPosts } from "@/server/site/queries";


/**
 * Berita terbaru dirender saat build; berita lain dirender saat pertama diminta lalu di-cache.
 * Cache Components mewajibkan minimal satu parameter, jadi saat belum ada berita dipakai slug
 * pengganti yang tidak mungkin valid (berisi "_"), yang menghasilkan 404.
 */
export async function generateStaticParams() {
  const slugs = await listRecentPostSlugs(20);
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "_belum-ada-berita" }];
}

export async function generateMetadata({ params }: PageProps<"/berita/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return { title: "Berita tidak ditemukan", robots: { index: false } };
  const description = post.excerpt ?? undefined;
  const images = post.coverUrl ? [{ url: post.coverUrl, alt: post.coverAlt ?? post.title }] : undefined;
  return {
    title: post.title,
    description,
    alternates: { canonical: `/berita/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `/berita/${post.slug}`,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      ...(images && { images }),
    },
    twitter: { card: "summary_large_image", title: post.title, description, ...(images && { images: images.map((i) => i.url) }) },
  };
}

export default async function NewsDetailPage({ params }: PageProps<"/berita/[slug]">) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();
  const [related, settings] = await Promise.all([listRelatedPosts(post.id, post.categoryId), getSiteSettings()]);
  const accent = post.category ? toAccent(post.category.accent) : "cyan";

  // JSON-LD Article (SEO).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    mainEntityOfPage: absoluteUrl(`/berita/${post.slug}`),
    image: post.coverUrl ? [absoluteUrl(post.coverUrl)] : undefined,
    publisher: {
      "@type": "Organization",
      name: settings?.siteName ?? "PRAKOVI",
      logo: { "@type": "ImageObject", url: absoluteUrl("/brand/logo-prakovi-vertical.svg") },
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="pb-20">
        <header className="border-b border-border-subtle bg-canvas-grid">
          <div className="mx-auto max-w-3xl px-4 pb-10 pt-10 sm:px-6 lg:pt-14">
            <nav aria-label="Remah roti" className="text-sm text-text-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href="/" className="hover:text-prakovi-navy hover:underline">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href="/berita" className="hover:text-prakovi-navy hover:underline">
                    Berita
                  </Link>
                </li>
                {post.category && (
                  <>
                    <li aria-hidden>/</li>
                    <li>
                      <Link href={`/berita?kategori=${post.category.slug}`} className="hover:text-prakovi-navy hover:underline">
                        {post.category.name}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
            </nav>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-text-muted">
              {post.category && <Badge tone={accent}>{post.category.name}</Badge>}
              {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{dateFormat.format(post.publishedAt)}</time>}
            </div>
            <h1 className="mt-5 text-3xl leading-tight font-extrabold text-balance sm:text-hero">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-text-muted">{post.excerpt}</p>}
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {post.coverUrl && (
            <AnchorFrame inset="sm" className="mt-10 bg-white">
              <div className="relative aspect-[16/9] overflow-hidden rounded-card bg-prakovi-canvas">
                <Image src={post.coverUrl} alt={post.coverAlt ?? ""} fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
              </div>
            </AnchorFrame>
          )}
          {/* Isi sudah disanitasi (allowlist ketat) di getPublishedPostBySlug. */}
          <div className="prakovi-prose mt-10" dangerouslySetInnerHTML={{ __html: post.content }} />

          <div className="mt-14 border-t border-border-subtle pt-6">
            <Link href="/berita" className="inline-flex items-center gap-2 text-sm font-semibold text-prakovi-navy hover:text-prakovi-magenta-text">
              <ArrowLeft aria-hidden className="size-4" />
              Kembali ke semua berita
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="terkait-title" className="border-t border-border-subtle bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="terkait-title" className="font-heading text-2xl font-bold text-prakovi-navy">
              Berita lainnya
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.id} className="flex">
                  <PostCard post={p} layout="column" className="w-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
