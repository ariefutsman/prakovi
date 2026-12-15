"use server";

// Dibuat dari template yang sama untuk semua modul berurutan (simpan / hapus / urutkan).
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, pillarSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/tentang";

export async function savePillarAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = pillarSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("savePillar", async () => {
    if (id) await prisma.pillar.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.pillar.aggregate({ _max: { order: true } });
      await prisma.pillar.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.pillars], PATH);
    return { ok: true, message: id ? "Pilar diperbarui." : "Pilar ditambahkan." };
  });
}

export async function deletePillarAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deletePillar", async () => {
    await prisma.pillar.delete({ where: { id } });
    invalidate([TAGS.pillars], PATH);
    return { ok: true, message: "Pilar dihapus." };
  });
}

export async function reorderPillarAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderPillar", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.pillar.update({ where: { id }, data: { order } }));
    invalidate([TAGS.pillars], PATH);
    return { ok: true };
  });
}
