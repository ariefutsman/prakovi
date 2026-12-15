import "server-only";
import { prisma } from "@/lib/prisma";

export function listBoardMemberForAdmin() {
  return prisma.boardMember.findMany({ orderBy: { order: "asc" } });
}
