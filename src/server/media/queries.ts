import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 24;

export type MediaTypeFilter = "image" | "svg" | "pdf";

export async function listMedia({ q, type, page }: { q?: string; type?: MediaTypeFilter; page: number }) {
  const where: Prisma.MediaAssetWhereInput = {
    ...(q && {
      OR: [{ originalName: { contains: q, mode: "insensitive" } }, { alt: { contains: q, mode: "insensitive" } }],
    }),
    ...(type === "image" && { mimeType: "image/webp" }),
    ...(type === "svg" && { mimeType: "image/svg+xml" }),
    ...(type === "pdf" && { mimeType: "application/pdf" }),
  };
  const [items, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        url: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        width: true,
        height: true,
        alt: true,
        createdAt: true,
        uploadedBy: { select: { name: true } },
      },
    }),
    prisma.mediaAsset.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type MediaListItem = Awaited<ReturnType<typeof listMedia>>["items"][number];
