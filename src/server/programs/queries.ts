import "server-only";
import { prisma } from "@/lib/prisma";

export function listProgramForAdmin() {
  return prisma.program.findMany({ orderBy: { order: "asc" } });
}
