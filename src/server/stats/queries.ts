import "server-only";
import { prisma } from "@/lib/prisma";

export function listStatsForAdmin() {
  return prisma.stat.findMany({ orderBy: { order: "asc" } });
}
