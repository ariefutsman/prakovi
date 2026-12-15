import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { CacheTag } from "@/lib/cache-tags";
import { GENERIC_ERROR, type ActionResult } from "@/lib/action-result";
import { Prisma } from "@/generated/prisma/client";

/** Segarkan cache publik (per tag) dan halaman admin terkait setelah data berubah. */
export function invalidate(tags: CacheTag[], adminPath: string) {
  for (const tag of tags) updateTag(tag);
  revalidatePath(adminPath);
}

/** Ubah ZodError menjadi ActionResult dengan pesan per field. */
export function validationFailed(error: z.ZodError): ActionResult & { ok: false } {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors };
}

/** Bungkus operasi tulis: error tak terduga dicatat di log server, pengguna melihat pesan umum. */
export async function runMutation<T = undefined>(label: string, fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { ok: false, message: "Data tidak ditemukan. Mungkin sudah dihapus." };
    }
    console.error(`[${label}]`, error);
    return { ok: false, message: GENERIC_ERROR };
  }
}

/** Simpan urutan baru: urutan array = nilai `order` (1, 2, 3, ...). */
export async function applyOrder(ids: string[], update: (id: string, order: number) => Prisma.PrismaPromise<unknown>) {
  await prisma.$transaction(ids.map((id, i) => update(id, i + 1)));
}

/** Slug unik: "judul", lalu "judul-2", "judul-3", ... */
export async function uniqueSlug(base: string, exists: (slug: string) => Promise<boolean>) {
  const root = base || "tanpa-judul";
  if (!(await exists(root))) return root;
  for (let i = 2; i < 1000; i++) {
    const candidate = `${root.slice(0, 75)}-${i}`;
    if (!(await exists(candidate))) return candidate;
  }
  return `${root.slice(0, 70)}-${Date.now().toString(36)}`;
}
