import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { sanitizePostHtml } from "@/lib/sanitize";

/*
 * Query situs publik. Semuanya di-cache ("use cache") dan diberi tag per modul;
 * server action admin memanggil updateTag(...) sehingga perubahan langsung tampil.
 * Hanya kolom yang aman ditampilkan ke publik yang diambil.
 */

export async function getSiteSettings() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  return prisma.siteSetting.findUnique({ where: { id: "default" } });
}

export async function getVisibleStats() {
  "use cache";
  cacheTag(TAGS.stats);
  cacheLife("days");
  return prisma.stat.findMany({
    where: { isVisible: true },
    orderBy: { order: "asc" },
    select: { id: true, value: true, label: true },
  });
}

export async function getAboutWithPillars() {
  "use cache";
  cacheTag(TAGS.about, TAGS.pillars);
  cacheLife("days");
  const [about, pillars] = await Promise.all([
    prisma.aboutContent.findUnique({ where: { id: "default" }, select: { history: true, vision: true, mission: true } }),
    prisma.pillar.findMany({
      orderBy: { order: "asc" },
      select: { id: true, title: true, description: true, icon: true, accent: true },
    }),
  ]);
  return { about, pillars };
}

export async function getPublishedPrograms() {
  "use cache";
  cacheTag(TAGS.programs);
  cacheLife("days");
  return prisma.program.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { order: "asc" },
    select: { id: true, title: true, summary: true, description: true, imageUrl: true, imageAlt: true, accent: true },
  });
}

export async function getLatestArtworks(limit: number) {
  "use cache";
  cacheTag(TAGS.artworks);
  cacheLife("days");
  return prisma.artwork.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    take: limit,
    select: { id: true, slug: true, title: true, artist: true, category: true, year: true, imageUrl: true, imageAlt: true, width: true, height: true },
  });
}

export async function getPublishedBoard() {
  "use cache";
  cacheTag(TAGS.board);
  cacheLife("days");
  return prisma.boardMember.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { order: "asc" },
    select: { id: true, name: true, position: true, group: true, photoUrl: true, photoAlt: true, accent: true },
  });
}

/**
 * Berita terbaru untuk beranda: 1 utama + 2 pendukung.
 * Berita terjadwal tayang otomatis: cache "minutes" membuat daftar dihitung ulang paling lambat beberapa menit
 * setelah jadwal terbit lewat.
 */
export async function getHomeNews() {
  "use cache";
  cacheTag(TAGS.posts, TAGS.postCategories);
  cacheLife("minutes");
  const where = { status: "PUBLISHED" as const, publishedAt: { lte: new Date() } };
  const select = {
    id: true,
    slug: true,
    title: true,
    excerpt: true,
    coverUrl: true,
    coverAlt: true,
    publishedAt: true,
    category: { select: { name: true, accent: true } },
  } as const;
  const [featured, latest] = await Promise.all([
    prisma.post.findFirst({ where: { ...where, isFeatured: true }, orderBy: { publishedAt: "desc" }, select }),
    prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, take: 3, select }),
  ]);
  const main = featured ?? latest[0] ?? null;
  const others = latest.filter((p) => p.id !== main?.id).slice(0, 2);
  return { main, others };
}

export async function getPublishedPartners() {
  "use cache";
  cacheTag(TAGS.partners);
  cacheLife("days");
  return prisma.partner.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { order: "asc" },
    select: { id: true, name: true, logoUrl: true, websiteUrl: true },
  });
}

export async function getPublishedFaqs() {
  "use cache";
  cacheTag(TAGS.faqs);
  cacheLife("days");
  return prisma.faq.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { order: "asc" },
    select: { id: true, question: true, answer: true },
  });
}

export type HomeNews = Awaited<ReturnType<typeof getHomeNews>>;
export type PublicArtwork = Awaited<ReturnType<typeof getLatestArtworks>>[number];

// ---------- Fase 7: halaman berita & galeri ----------

export const NEWS_PAGE_SIZE = 9;

const postCardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverUrl: true,
  coverAlt: true,
  publishedAt: true,
  category: { select: { name: true, slug: true, accent: true } },
} as const;

/** Berita yang sudah terbit (status PUBLISHED dan tanggal terbit sudah lewat). */
const publishedNow = () => ({ status: "PUBLISHED" as const, publishedAt: { lte: new Date() } });

export async function listPublishedPosts({ categorySlug, page }: { categorySlug?: string; page: number }) {
  "use cache";
  cacheTag(TAGS.posts, TAGS.postCategories);
  cacheLife("minutes");
  const where = { ...publishedNow(), ...(categorySlug && { category: { slug: categorySlug } }) };
  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * NEWS_PAGE_SIZE,
      take: NEWS_PAGE_SIZE,
      select: postCardSelect,
    }),
    prisma.post.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / NEWS_PAGE_SIZE)) };
}

/** Kategori yang punya minimal satu berita terbit (untuk filter). */
export async function listPublicPostCategories() {
  "use cache";
  cacheTag(TAGS.posts, TAGS.postCategories);
  cacheLife("minutes");
  return prisma.postCategory.findMany({
    where: { posts: { some: publishedNow() } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, accent: true },
  });
}

/** Detail berita. Isi disanitasi lagi saat render (pertahanan berlapis, CLAUDE.md Bagian 10). */
export async function getPublishedPostBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.posts, TAGS.postCategories);
  cacheLife("minutes");
  const post = await prisma.post.findFirst({
    where: { ...publishedNow(), slug },
    select: { ...postCardSelect, content: true, updatedAt: true, categoryId: true },
  });
  if (!post) return null;
  return { ...post, content: sanitizePostHtml(post.content) };
}

export async function listRelatedPosts(excludeId: string, categoryId: string | null) {
  "use cache";
  cacheTag(TAGS.posts, TAGS.postCategories);
  cacheLife("minutes");
  const base = { ...publishedNow(), id: { not: excludeId } };
  const sameCategory = categoryId
    ? await prisma.post.findMany({ where: { ...base, categoryId }, orderBy: { publishedAt: "desc" }, take: 3, select: postCardSelect })
    : [];
  if (sameCategory.length >= 3) return sameCategory;
  const rest = await prisma.post.findMany({
    where: { ...base, id: { notIn: [excludeId, ...sameCategory.map((p) => p.id)] } },
    orderBy: { publishedAt: "desc" },
    take: 3 - sameCategory.length,
    select: postCardSelect,
  });
  return [...sameCategory, ...rest];
}

/** Slug berita terbaru untuk dirender saat build; sisanya dirender saat pertama diminta. */
export async function listRecentPostSlugs(limit: number) {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("minutes");
  const rows = await prisma.post.findMany({ where: publishedNow(), orderBy: { publishedAt: "desc" }, take: limit, select: { slug: true } });
  return rows.map((r) => r.slug);
}

/** Semua karya tayang untuk /karya (data ringan; gambar dimuat lazy). */
export async function listAllPublishedArtworks() {
  "use cache";
  cacheTag(TAGS.artworks);
  cacheLife("days");
  return prisma.artwork.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: { id: true, slug: true, title: true, artist: true, category: true, year: true, imageUrl: true, imageAlt: true, width: true, height: true },
  });
}

export type PostCard = Awaited<ReturnType<typeof listPublishedPosts>>["items"][number];

/** Semua berita terbit untuk sitemap.xml (slug + tanggal ubah). */
export async function listPostsForSitemap() {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("minutes");
  return prisma.post.findMany({ where: publishedNow(), orderBy: { publishedAt: "desc" }, select: { slug: true, updatedAt: true } });
}
