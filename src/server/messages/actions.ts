"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/action-result";
import { idSchema } from "@/lib/validators/content";
import { requireSuperAdmin, requireUser } from "@/server/auth/session";
import { runMutation } from "@/server/content/helpers";

const statusSchema = z.enum(["UNREAD", "READ", "ARCHIVED"]);
const MESSAGES = { UNREAD: "Ditandai belum dibaca.", READ: "Ditandai sudah dibaca.", ARCHIVED: "Pesan diarsipkan." } as const;

export async function setMessageStatusAction(id: string, status: unknown, options: { silent?: boolean } = {}): Promise<ActionResult> {
  await requireUser();
  const parsed = statusSchema.safeParse(status);
  if (!idSchema.safeParse(id).success || !parsed.success) return { ok: false, message: "Data tidak valid." };
  return runMutation("setMessageStatus", async () => {
    await prisma.contactMessage.update({ where: { id }, data: { status: parsed.data } });
    // Layout admin disegarkan agar badge di menu terbarui. Tidak untuk mode senyap (tandai dibaca saat dibuka):
    // revalidatePath memicu refresh router klien yang akan menutup pesan yang sedang dibaca.
    if (!options.silent) revalidatePath("/admin", "layout");
    return { ok: true, message: options.silent ? undefined : MESSAGES[parsed.data] };
  });
}

/** Hapus pesan (mis. atas permintaan pemilik data). Khusus Super Admin. */
export async function deleteMessageAction(id: string): Promise<ActionResult> {
  await requireSuperAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Data tidak ditemukan." };
  return runMutation("deleteMessage", async () => {
    await prisma.contactMessage.delete({ where: { id } });
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Pesan dihapus." };
  });
}
