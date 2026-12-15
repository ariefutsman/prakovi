"use server";

// Dibuat dari template yang sama untuk semua modul berurutan (simpan / hapus / urutkan).
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, programSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/program";

export async function saveProgramAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = programSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("saveProgram", async () => {
    if (id) await prisma.program.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.program.aggregate({ _max: { order: true } });
      await prisma.program.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.programs], PATH);
    return { ok: true, message: id ? "Program diperbarui." : "Program ditambahkan." };
  });
}

export async function deleteProgramAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteProgram", async () => {
    await prisma.program.delete({ where: { id } });
    invalidate([TAGS.programs], PATH);
    return { ok: true, message: "Program dihapus." };
  });
}

export async function reorderProgramAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderProgram", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.program.update({ where: { id }, data: { order } }));
    invalidate([TAGS.programs], PATH);
    return { ok: true };
  });
}
