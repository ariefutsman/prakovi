"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { slugify } from "@/lib/slug";
import { artworkDraftSchema, artworkSchema, idSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { invalidate, runMutation, uniqueSlug, validationFailed } from "@/server/content/helpers";

const PATH = "/admin/karya";

const slugTaken = async (slug: string) => (await prisma.artwork.count({ where: { slug } })) > 0;

export async function saveArtworkAction(id: string | null, input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = artworkSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };

  return runMutation("saveArtwork", async () => {
    if (id) {
      // Slug tidak diubah saat edit agar tautan yang sudah dibagikan tetap berfungsi.
      await prisma.artwork.update({ where: { id }, data: parsed.data });
    } else {
      const slug = await uniqueSlug(slugify(parsed.data.title), slugTaken);
      await prisma.artwork.create({ data: { ...parsed.data, slug } });
    }
    invalidate([TAGS.artworks], PATH);
    return { ok: true, message: id ? "Karya diperbarui." : "Karya ditambahkan." };
  });
}

/** Dipanggil per file saat unggah massal: membuat karya berstatus draf yang dilengkapi kemudian. */
export async function createArtworkDraftAction(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = artworkDraftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Data unggahan tidak valid." };

  return runMutation("createArtworkDraft", async () => {
    const title =
      parsed.data.originalName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 150) || "Karya tanpa judul";
    const slug = await uniqueSlug(slugify(title), slugTaken);
    await prisma.artwork.create({
      data: {
        title,
        slug,
        artist: "",
        category: "",
        imageUrl: parsed.data.imageUrl,
        imageAlt: parsed.data.imageAlt ?? "",
        status: "DRAFT",
      },
    });
    invalidate([TAGS.artworks], PATH);
    return { ok: true };
  });
}

export async function deleteArtworkAction(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteArtwork", async () => {
    await prisma.artwork.delete({ where: { id } });
    invalidate([TAGS.artworks], PATH);
    return { ok: true, message: "Karya dihapus. File gambarnya tetap ada di Media Library." };
  });
}
