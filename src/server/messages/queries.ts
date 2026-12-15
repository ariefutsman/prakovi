import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 20;

/** inbox = belum dibaca + sudah dibaca (tanpa arsip). */
export type MessageBox = "inbox" | "unread" | "archived";

export async function listMessagesForAdmin({ box, q, page }: { box: MessageBox; q?: string; page: number }) {
  const where: Prisma.ContactMessageWhereInput = {
    status: box === "archived" ? "ARCHIVED" : box === "unread" ? "UNREAD" : { in: ["UNREAD", "READ"] },
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
        { message: { contains: q, mode: "insensitive" } },
      ],
    }),
  };
  const [items, total] = await Promise.all([
    prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.contactMessage.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Jumlah untuk badge menu admin. */
export async function getInboxCounts() {
  const [newApplications, unreadMessages] = await Promise.all([
    prisma.membershipApplication.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
  ]);
  return { newApplications, unreadMessages };
}
