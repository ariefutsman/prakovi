"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, statSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/statistik";

export async function saveStatAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = statSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("saveStat", async () => {
    if (id) await prisma.stat.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.stat.aggregate({ _max: { order: true } });
      await prisma.stat.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.stats], PATH);
    return { ok: true, message: id ? "Statistik diperbarui." : "Statistik ditambahkan." };
  });
}

export async function deleteStatAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteStat", async () => {
    await prisma.stat.delete({ where: { id } });
    invalidate([TAGS.stats], PATH);
    return { ok: true, message: "Statistik dihapus." };
  });
}

export async function reorderStatsAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderStats", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.stat.update({ where: { id }, data: { order } }));
    invalidate([TAGS.stats], PATH);
    return { ok: true };
  });
}
