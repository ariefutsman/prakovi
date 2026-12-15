"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { wibLocalToDate } from "@/lib/datetime";
import { htmlToText, sanitizePostHtml } from "@/lib/sanitize";
import { slugify } from "@/lib/slug";
import { idSchema, postCategorySchema, postSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { invalidate, runMutation, uniqueSlug, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/berita";

export async function savePostAction(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Berita tidak ditemukan." };

  const { slug: rawSlug, publishedAt: rawDate, content: rawContent, ...rest } = parsed.data;
  const content = sanitizePostHtml(rawContent);
  if (rest.status === "PUBLISHED" && !htmlToText(content)) {
    return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: { content: ["Isi berita wajib diisi sebelum diterbitkan."] } };
  }

  // Terbit tanpa tanggal = sekarang; tanggal di masa depan = terjadwal.
  const publishedAt = rawDate ? wibLocalToDate(rawDate) : rest.status === "PUBLISHED" ? new Date() : null;

  return runMutation<{ id: string }>("savePost", async () => {
    const slug = await uniqueSlug(slugify(rawSlug || rest.title), async (s) =>
      (await prisma.post.count({ where: { slug: s, ...(id && { id: { not: id } }) } })) > 0,
    );
    const data = { ...rest, slug, content, publishedAt };

    const saved = await prisma.$transaction(async (tx) => {
      // Hanya satu berita utama (featured) pada satu waktu.
      if (data.isFeatured) await tx.post.updateMany({ where: { isFeatured: true, ...(id && { id: { not: id } }) }, data: { isFeatured: false } });
      return id
        ? tx.post.update({ where: { id }, data, select: { id: true } })
        : tx.post.create({ data: { ...data, authorId: user.id }, select: { id: true } });
    });

    invalidate([TAGS.posts], PATH);
    const message =
      data.status === "DRAFT"
        ? "Draf disimpan."
        : publishedAt && publishedAt > new Date()
          ? "Berita dijadwalkan terbit."
          : "Berita diterbitkan.";
    return { ok: true, message, data: { id: saved.id } };
  });
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Berita tidak ditemukan." };
  return runMutation("deletePost", async () => {
    await prisma.post.delete({ where: { id } });
    invalidate([TAGS.posts], PATH);
    return { ok: true, message: "Berita dihapus." };
  });
}

// ---------- Kategori ----------

export async function savePostCategoryAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = postCategorySchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Kategori tidak ditemukan." };

  const duplicate = await prisma.postCategory.findFirst({
    where: { name: { equals: parsed.data.name, mode: "insensitive" }, ...(id && { id: { not: id } }) },
  });
  if (duplicate) return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: { name: ["Kategori dengan nama ini sudah ada."] } };

  return runMutation("savePostCategory", async () => {
    const slug = await uniqueSlug(slugify(parsed.data.name), async (s) =>
      (await prisma.postCategory.count({ where: { slug: s, ...(id && { id: { not: id } }) } })) > 0,
    );
    if (id) await prisma.postCategory.update({ where: { id }, data: { ...parsed.data, slug } });
    else await prisma.postCategory.create({ data: { ...parsed.data, slug } });
    invalidate([TAGS.postCategories, TAGS.posts], PATH);
    return { ok: true, message: id ? "Kategori diperbarui." : "Kategori ditambahkan." };
  });
}

export async function deletePostCategoryAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Kategori tidak ditemukan." };
  return runMutation("deletePostCategory", async () => {
    // Relasi onDelete: SetNull → berita dalam kategori ini menjadi tanpa kategori.
    await prisma.postCategory.delete({ where: { id } });
    invalidate([TAGS.postCategories, TAGS.posts], PATH);
    return { ok: true, message: "Kategori dihapus." };
  });
}
