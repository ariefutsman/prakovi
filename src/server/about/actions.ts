"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { aboutSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { invalidate, runMutation, validationFailed } from "@/server/content/helpers";

export async function saveAboutAction(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = aboutSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  return runMutation("saveAbout", async () => {
    await prisma.aboutContent.upsert({
      where: { id: "default" },
      create: { id: "default", ...parsed.data },
      update: parsed.data,
    });
    invalidate([TAGS.about], "/admin/tentang");
    return { ok: true, message: "Tentang PRAKOVI disimpan." };
  });
}
