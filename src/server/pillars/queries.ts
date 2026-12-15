import "server-only";
import { prisma } from "@/lib/prisma";

export function listPillarForAdmin() {
  return prisma.pillar.findMany({ orderBy: { order: "asc" } });
}
