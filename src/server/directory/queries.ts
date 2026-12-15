import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { Prisma } from "@/generated/prisma/client";

const ADMIN_PAGE_SIZE = 20;
export const DIRECTORY_PAGE_SIZE = 24;

export async function listMemberProfilesForAdmin({ q, consent, page }: { q?: string; consent?: "yes" | "no"; page: number }) {
  const where: Prisma.MemberProfileWhereInput = {
    ...(q && {
      OR: [
        { displayName: { contains: q, mode: "insensitive" } },
        { field: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
      ],
    }),
    ...(consent && { publicConsent: consent === "yes" }),
  };
  const [items, total] = await Promise.all([
    prisma.memberProfile.findMany({
      where,
      orderBy: { displayName: "asc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { application: { select: { status: true } } },
    }),
    prisma.memberProfile.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

/** Semua bidang yang pernah diisi (saran isian di form admin). */
export async function listMemberFieldsForAdmin() {
  const rows = await prisma.memberProfile.findMany({
    where: { field: { not: null } },
    distinct: ["field"],
    select: { field: true },
    orderBy: { field: "asc" },
  });
  return rows.map((r) => r.field).filter((f): f is string => !!f);
}

/**
 * Syarat tampil di direktori publik (CLAUDE.md Bagian 5): persetujuan eksplisit (publicConsent),
 * dan jika profil berasal dari pendaftaran, statusnya harus DITERIMA.
 */
const PUBLIC_WHERE: Prisma.MemberProfileWhereInput = {
  publicConsent: true,
  OR: [{ applicationId: null }, { application: { status: "ACCEPTED" } }],
};

/** Direktori publik. Hanya kolom yang boleh tampil; kontak hanya jika ada persetujuan terpisah. */
export async function listPublicDirectory({ q, field, page }: { q?: string; field?: string; page: number }) {
  "use cache";
  cacheTag(TAGS.directory);
  cacheLife("hours");
  const where: Prisma.MemberProfileWhereInput = {
    AND: [
      PUBLIC_WHERE,
      ...(q
        ? [
            {
              OR: [
                { displayName: { contains: q, mode: "insensitive" as const } },
                { field: { contains: q, mode: "insensitive" as const } },
                { city: { contains: q, mode: "insensitive" as const } },
              ],
            },
          ]
        : []),
      ...(field ? [{ field: { equals: field, mode: "insensitive" as const } }] : []),
    ],
  };
  const [rows, total] = await Promise.all([
    prisma.memberProfile.findMany({
      where,
      orderBy: { displayName: "asc" },
      skip: (page - 1) * DIRECTORY_PAGE_SIZE,
      take: DIRECTORY_PAGE_SIZE,
      select: {
        id: true,
        displayName: true,
        field: true,
        city: true,
        portfolioUrl: true,
        showContactConsent: true,
        contactEmail: true,
        contactPhone: true,
      },
    }),
    prisma.memberProfile.count({ where }),
  ]);
  // Buang data kontak di server jika tidak ada persetujuan, agar tidak ikut terkirim ke klien.
  const items = rows.map(({ showContactConsent, contactEmail, contactPhone, ...rest }) => ({
    ...rest,
    contactEmail: showContactConsent ? contactEmail : null,
    contactPhone: showContactConsent ? contactPhone : null,
  }));
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / DIRECTORY_PAGE_SIZE)) };
}

/** Daftar bidang unik untuk filter direktori. */
export async function listPublicDirectoryFields() {
  "use cache";
  cacheTag(TAGS.directory);
  cacheLife("hours");
  const rows = await prisma.memberProfile.findMany({
    where: { ...PUBLIC_WHERE, field: { not: null } },
    distinct: ["field"],
    select: { field: true },
    orderBy: { field: "asc" },
  });
  return rows.map((r) => r.field).filter((f): f is string => !!f);
}
