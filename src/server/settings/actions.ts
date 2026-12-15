"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import type { ActionResult } from "@/lib/action-result";
import { siteSettingSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { invalidate, runMutation, validationFailed } from "@/server/content/helpers";

export async function saveSiteSettingAction(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = siteSettingSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);

  return runMutation("saveSiteSetting", async () => {
    // Hanya simpan tautan sosial yang terisi.
    const socialLinks = Object.fromEntries(Object.entries(parsed.data.socialLinks).filter(([, v]) => v));
    const data = { ...parsed.data, socialLinks };
    await prisma.siteSetting.upsert({ where: { id: "default" }, create: { id: "default", ...data }, update: data });
    invalidate([TAGS.settings], "/admin/pengaturan");
    return { ok: true, message: "Pengaturan situs disimpan." };
  });
}
