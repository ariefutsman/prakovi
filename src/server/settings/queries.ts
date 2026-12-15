import "server-only";
import { prisma } from "@/lib/prisma";

export async function getSiteSettingForAdmin() {
  return prisma.siteSetting.findUnique({ where: { id: "default" } });
}
