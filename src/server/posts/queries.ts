import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 20;

export type PostStatusFilter = "DRAFT" | "PUBLISHED" | "SCHEDULED";

export async function listPostsForAdmin({ q, status, categoryId, page }: { q?: string; status?: PostStatusFilter; categoryId?: string; page: number }) {
  const now = new Date();
  const where: Prisma.PostWhereInput = {
    ...(q && { title: { contains: q, mode: "insensitive" } }),
    ...(categoryId && { categoryId }),
    ...(status === "DRAFT" && { status: "DRAFT" }),
    ...(status === "PUBLISHED" && { status: "PUBLISHED", publishedAt: { lte: now } }),
    ...(status === "SCHEDULED" && { status: "PUBLISHED", publishedAt: { gt: now } }),
  };
  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        isFeatured: true,
        coverUrl: true,
        updatedAt: true,
        category: { select: { name: true, accent: true } },
        author: { select: { name: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function getPostForAdmin(id: string) {
  return prisma.post.findUnique({ where: { id } });
}

export function listPostCategoriesForAdmin() {
  return prisma.postCategory.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
}
