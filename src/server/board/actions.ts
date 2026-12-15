"use server";

// Dibuat dari template yang sama untuk semua modul berurutan (simpan / hapus / urutkan).
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, boardMemberSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/pengurus";

export async function saveBoardMemberAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = boardMemberSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("saveBoardMember", async () => {
    if (id) await prisma.boardMember.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.boardMember.aggregate({ _max: { order: true } });
      await prisma.boardMember.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.board], PATH);
    return { ok: true, message: id ? "Data pengurus diperbarui." : "Data pengurus ditambahkan." };
  });
}

export async function deleteBoardMemberAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteBoardMember", async () => {
    await prisma.boardMember.delete({ where: { id } });
    invalidate([TAGS.board], PATH);
    return { ok: true, message: "Data pengurus dihapus." };
  });
}

export async function reorderBoardMemberAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderBoardMember", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.boardMember.update({ where: { id }, data: { order } }));
    invalidate([TAGS.board], PATH);
    return { ok: true };
  });
}
