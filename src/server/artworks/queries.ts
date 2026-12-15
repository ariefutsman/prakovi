import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 24;

export async function listArtworksForAdmin({
  q,
  category,
  status,
  page,
}: {
  q?: string;
  category?: string;
  status?: "DRAFT" | "PUBLISHED";
  page: number;
}) {
  const where: Prisma.ArtworkWhereInput = {
    ...(q && {
      OR: [{ title: { contains: q, mode: "insensitive" } }, { artist: { contains: q, mode: "insensitive" } }],
    }),
    ...(category && { category }),
    ...(status && { status }),
  };
  const [items, total, categories] = await Promise.all([
    prisma.artwork.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.artwork.count({ where }),
    listArtworkCategories(),
  ]);
  return { items, total, categories, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function listArtworkCategories() {
  const rows = await prisma.artwork.findMany({
    where: { category: { not: "" } },
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
  return rows.map((r) => r.category);
}
