"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { GENERIC_ERROR, type ActionResult } from "@/lib/action-result";
import { getClientIp, hitRateLimit } from "@/lib/rate-limit";
import { applicationSchema, contactSchema } from "@/lib/validators/public-forms";
import { validationFailed } from "@/server/content/helpers";
import { notifyAdmins } from "@/server/notify";

/*
 * Formulir publik (CLAUDE.md Bagian 10): validasi Zod di server, honeypot, rate limit per IP,
 * dan pesan error umum (detail hanya di log server). Server Actions Next.js juga sudah
 * menolak permintaan lintas-origin (pemeriksaan Origin vs Host).
 */

const RATE_LIMITED = "Terlalu banyak pengiriman dari jaringan Anda. Silakan coba lagi nanti.";

async function limit(kind: string, max: number, windowSec: number) {
  const ip = getClientIp(await headers());
  return hitRateLimit(`form:${kind}:${ip}`, max, windowSec);
}

export async function submitApplicationAction(input: unknown): Promise<ActionResult> {
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  const { website, privacyConsent: _consent, ...data } = parsed.data;
  void _consent;

  // Bot mengisi honeypot: balas seolah berhasil, tetapi tidak menyimpan apa pun.
  if (website) return { ok: true };

  if (!(await limit("application", 5, 60 * 60)).ok) return { ok: false, message: RATE_LIMITED };

  try {
    const app = await prisma.membershipApplication.create({ data: { ...data, privacyConsentAt: new Date() }, select: { id: true } });
    await notifyAdmins({ type: "application", id: app.id });
    return { ok: true };
  } catch (error) {
    console.error("[submitApplication]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
}

export async function submitContactAction(input: unknown): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return validationFailed(parsed.error);
  const { website, privacyConsent: _consent, ...data } = parsed.data;
  void _consent;

  if (website) return { ok: true };

  if (!(await limit("contact", 5, 10 * 60)).ok) return { ok: false, message: RATE_LIMITED };

  try {
    const msg = await prisma.contactMessage.create({ data, select: { id: true } });
    await notifyAdmins({ type: "contact", id: msg.id });
    return { ok: true };
  } catch (error) {
    console.error("[submitContact]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
}
