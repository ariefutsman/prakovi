"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idSchema } from "@/lib/validators/content";
import { requireSuperAdmin, requireUser } from "@/server/auth/session";
import { invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/pendaftaran";

const statusSchema = z.object({
  status: z.enum(["NEW", "IN_REVIEW", "ACCEPTED", "REJECTED"]),
  adminNote: z
    .string()
    .trim()
    .max(2000, "Catatan maksimal 2.000 karakter.")
    .optional()
    .transform((v) => v || null),
});

/**
 * Ubah status + catatan internal. Saat DITERIMA pertama kali, profil Direktori Anggota dibuat otomatis
 * dengan persetujuan sesuai pilihan pendaftar di formulir (waktu persetujuan = waktu formulir dikirim).
 * Profil dari pendaftaran yang statusnya bukan DITERIMA otomatis tidak tampil di direktori publik.
 */
export async function updateApplicationStatusAction(id: string, input: unknown): Promise<ActionResult<{ profileCreated: boolean }>> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  const { status, adminNote } = parsed.data;

  return runMutation("updateApplicationStatus", async () => {
    const profileCreated = await prisma.$transaction(async (tx) => {
      const app = await tx.membershipApplication.update({
        where: { id },
        data: { status, adminNote },
        include: { memberProfile: { select: { id: true } } },
      });
      if (status !== "ACCEPTED" || app.memberProfile) return false;
      await tx.memberProfile.create({
        data: {
          applicationId: app.id,
          displayName: app.fullName,
          field: app.field,
          city: app.city,
          portfolioUrl: app.portfolioUrl,
          publicConsent: app.directoryConsent,
          publicConsentAt: app.directoryConsent ? app.privacyConsentAt : null,
          showContactConsent: app.contactConsent,
          contactEmail: app.contactConsent ? app.email : null,
          contactPhone: app.contactConsent ? app.phone : null,
        },
      });
      return true;
    });
    invalidate([TAGS.directory], PATH);
    revalidatePath("/admin", "layout"); // badge "pendaftar baru" di menu
    return {
      ok: true,
      message: profileCreated ? "Status diperbarui. Profil direktori dibuat sesuai persetujuan pendaftar." : "Status diperbarui.",
      data: { profileCreated },
    };
  });
}

/**
 * Hapus data pendaftar (mis. atas permintaan pemilik data, UU PDP). Khusus Super Admin.
 * Profil direktori yang sudah dibuat tidak ikut terhapus; hapus terpisah di menu Direktori bila perlu.
 */
export async function deleteApplicationAction(id: string): Promise<ActionResult> {
  await requireSuperAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteApplication", async () => {
    await prisma.membershipApplication.delete({ where: { id } });
    invalidate([TAGS.directory], PATH);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Data pendaftar dihapus." };
  });
}
