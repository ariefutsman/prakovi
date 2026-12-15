import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { ApplicationStatus } from "@/generated/prisma/enums";

const PAGE_SIZE = 20;

export type ApplicationFilter = { q?: string; status?: ApplicationStatus };

export function applicationWhere({ q, status }: ApplicationFilter): Prisma.MembershipApplicationWhereInput {
  return {
    ...(status && { status }),
    ...(q && {
      OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { field: { contains: q, mode: "insensitive" } },
      ],
    }),
  };
}

export async function listApplicationsForAdmin(filter: ApplicationFilter & { page: number }) {
  const where = applicationWhere(filter);
  const [items, total, counts] = await Promise.all([
    prisma.membershipApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filter.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, fullName: true, email: true, city: true, field: true, status: true, createdAt: true },
    }),
    prisma.membershipApplication.count({ where }),
    prisma.membershipApplication.groupBy({ by: ["status"], _count: true }),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count])) as Partial<Record<ApplicationStatus, number>>;
  return { items, total, byStatus, page: filter.page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function getApplicationForAdmin(id: string) {
  return prisma.membershipApplication.findUnique({
    where: { id },
    include: { memberProfile: { select: { id: true, publicConsent: true, showContactConsent: true } } },
  });
}

/** Untuk ekspor CSV: semua kolom, sesuai filter yang sedang aktif. */
export function listApplicationsForExport(filter: ApplicationFilter) {
  return prisma.membershipApplication.findMany({ where: applicationWhere(filter), orderBy: { createdAt: "desc" }, take: 10_000 });
}
