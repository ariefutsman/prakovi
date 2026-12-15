import "server-only";
import { prisma } from "@/lib/prisma";

export function listFaqForAdmin() {
  return prisma.faq.findMany({ orderBy: { order: "asc" } });
}
