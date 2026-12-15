"use server";

// Dibuat dari template yang sama untuk semua modul berurutan (simpan / hapus / urutkan).
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, partnerSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/mitra";

export async function savePartnerAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = partnerSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("savePartner", async () => {
    if (id) await prisma.partner.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.partner.aggregate({ _max: { order: true } });
      await prisma.partner.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.partners], PATH);
    return { ok: true, message: id ? "Mitra diperbarui." : "Mitra ditambahkan." };
  });
}

export async function deletePartnerAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deletePartner", async () => {
    await prisma.partner.delete({ where: { id } });
    invalidate([TAGS.partners], PATH);
    return { ok: true, message: "Mitra dihapus." };
  });
}

export async function reorderPartnerAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderPartner", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.partner.update({ where: { id }, data: { order } }));
    invalidate([TAGS.partners], PATH);
    return { ok: true };
  });
}
