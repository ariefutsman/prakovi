import "server-only";
import { prisma } from "@/lib/prisma";

export function getAboutForAdmin() {
  return prisma.aboutContent.findUnique({ where: { id: "default" } });
}
