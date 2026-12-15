"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";
import { GENERIC_ERROR, type ActionResult } from "@/lib/action-result";
import { updateMediaAltSchema } from "@/lib/validators/media";
import { requireUser } from "@/server/auth/session";
import { findMediaUsage } from "@/server/media/usage";

export async function updateMediaAltAction(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = updateMediaAltSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Isian tidak valid." };
  try {
    await prisma.mediaAsset.update({ where: { id: parsed.data.id }, data: { alt: parsed.data.alt || null } });
  } catch (error) {
    console.error("[updateMediaAltAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/media");
  return { ok: true, message: "Teks alternatif disimpan." };
}

export async function deleteMediaAction(id: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = z.string().cuid().safeParse(id);
  if (!parsed.success) return { ok: false, message: "File tidak ditemukan." };

  try {
    const asset = await prisma.mediaAsset.findUnique({ where: { id: parsed.data } });
    if (!asset) return { ok: false, message: "File tidak ditemukan." };

    // Jangan hapus file yang masih dipakai konten mana pun.
    const usage = await findMediaUsage(asset.url);
    if (usage.length > 0) {
      const list = usage.map((u) => `${u.module}: ${u.label}`).join("; ");
      return { ok: false, message: `File masih dipakai (${list}). Lepaskan dulu dari konten tersebut.` };
    }

    await prisma.mediaAsset.delete({ where: { id: asset.id } });
    await getStorage().delete(asset.storageKey);
  } catch (error) {
    console.error("[deleteMediaAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/media");
  return { ok: true, message: "File dihapus." };
}

const pickerQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.number().int().min(1).max(10_000).default(1),
});

export type PickerMedia = { id: string; url: string; alt: string | null; originalName: string; width: number | null; height: number | null };

/** Daftar gambar (WebP/SVG) untuk MediaPicker di form konten. */
export async function listPickerMediaAction(
  input: unknown,
): Promise<{ items: PickerMedia[]; page: number; pageCount: number }> {
  await requireUser();
  const { q, page } = pickerQuerySchema.parse(input ?? {});
  const PAGE_SIZE = 18;
  const where = {
    mimeType: { in: ["image/webp", "image/svg+xml"] },
    ...(q && {
      OR: [
        { originalName: { contains: q, mode: "insensitive" as const } },
        { alt: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };
  const [items, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, url: true, alt: true, originalName: true, width: true, height: true },
    }),
    prisma.mediaAsset.count({ where }),
  ]);
  return { items, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
