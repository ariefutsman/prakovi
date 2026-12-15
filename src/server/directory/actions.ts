"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idSchema, memberProfileSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/direktori";

export async function saveMemberProfileAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = memberProfileSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  const data = parsed.data;

  return runMutation("saveMemberProfile", async () => {
    const existing = id ? await prisma.memberProfile.findUniqueOrThrow({ where: { id }, select: { publicConsentAt: true } }) : null;
    // Catat waktu persetujuan saat pertama dicentang; hapus saat persetujuan dicabut.
    const publicConsentAt = data.publicConsent ? (existing?.publicConsentAt ?? new Date()) : null;
    const payload = { ...data, publicConsentAt };
    if (id) await prisma.memberProfile.update({ where: { id }, data: payload });
    else await prisma.memberProfile.create({ data: payload });
    invalidate([TAGS.directory], PATH);
    return { ok: true, message: id ? "Profil diperbarui." : "Profil ditambahkan." };
  });
}

export async function deleteMemberProfileAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteMemberProfile", async () => {
    await prisma.memberProfile.delete({ where: { id } });
    invalidate([TAGS.directory], PATH);
    return { ok: true, message: "Profil dihapus." };
  });
}
