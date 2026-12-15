"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { changePasswordSchema, loginSchema } from "@/lib/validators/auth";
import { GENERIC_ERROR, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/server/auth/session";

// Hanya izinkan redirect internal ke /admin (mencegah open redirect).
function safeCallbackUrl(value: unknown) {
  return typeof value === "string" && /^\/admin(\/[\w\-/]*)?$/.test(value) ? value : "/admin";
}

export async function loginAction(input: unknown, callbackUrl?: string): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Periksa kembali email dan kata sandi." };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: safeCallbackUrl(callbackUrl) });
    return { ok: true };
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === "rate_limited") {
      return { ok: false, message: "Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit." };
    }
    if (error instanceof AuthError) {
      return { ok: false, message: "Email atau kata sandi salah." };
    }
    throw error; // redirect sukses dari signIn dilempar sebagai error khusus Next.js
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const sessionUser = await requireUser({ allowMustChangePassword: true });
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: sessionUser.id } });
    if (!user || !(await verifyPassword(user.passwordHash, parsed.data.currentPassword))) {
      return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: { currentPassword: ["Kata sandi saat ini salah."] } };
    }
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(parsed.data.newPassword),
        mustChangePassword: false,
        sessionVersion: { increment: 1 }, // semua sesi lama (termasuk perangkat lain) berakhir
      },
    });
  } catch (error) {
    console.error("[changePasswordAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }

  await signOut({ redirectTo: "/admin/login?status=password-changed" });
  return { ok: true };
}
