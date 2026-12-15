"use server";

// Dibuat dari template yang sama untuk semua modul berurutan (simpan / hapus / urutkan).
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { idListSchema, idSchema, faqSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { applyOrder, invalidate, runMutation, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/faq";

export async function saveFaqAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = faqSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("saveFaq", async () => {
    if (id) await prisma.faq.update({ where: { id }, data: parsed.data });
    else {
      const last = await prisma.faq.aggregate({ _max: { order: true } });
      await prisma.faq.create({ data: { ...parsed.data, order: (last._max.order ?? 0) + 1 } });
    }
    invalidate([TAGS.faqs], PATH);
    return { ok: true, message: id ? "FAQ diperbarui." : "FAQ ditambahkan." };
  });
}

export async function deleteFaqAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteFaq", async () => {
    await prisma.faq.delete({ where: { id } });
    invalidate([TAGS.faqs], PATH);
    return { ok: true, message: "FAQ dihapus." };
  });
}

export async function reorderFaqAction(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = idListSchema.safeParse(ids);
  if (!parsed.success) return { ok: false, message: "Urutan tidak valid." };
  return runMutation("reorderFaq", async () => {
    await applyOrder(parsed.data, (id, order) => prisma.faq.update({ where: { id }, data: { order } }));
    invalidate([TAGS.faqs], PATH);
    return { ok: true };
  });
}
