import "server-only";
import { prisma } from "@/lib/prisma";

export async function getDashboardSummary() {
  const [newApplications, unreadMessages, latestPosts] = await Promise.all([
    prisma.membershipApplication.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
  ]);
  return { newApplications, unreadMessages, latestPosts };
}
