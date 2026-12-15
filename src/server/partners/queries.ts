import "server-only";
import { prisma } from "@/lib/prisma";

export function listPartnerForAdmin() {
  return prisma.partner.findMany({ orderBy: { order: "asc" } });
}
