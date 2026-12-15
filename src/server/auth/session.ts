import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/auth";
import type { Role } from "@/generated/prisma/enums";

export type SessionUser = Session["user"];

// Dibungkus cache() agar validasi sesi (termasuk query DB di callback jwt) hanya sekali per request.
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  return session?.user?.id ? session.user : null;
});

type RequireOptions = { role?: Role; allowMustChangePassword?: boolean };

/**
 * Wajib dipanggil di setiap halaman admin dan server action admin.
 * Tanpa sesi → ke halaman login; wajib ganti password → ke halaman ganti password;
 * peran kurang → ke dashboard.
 */
export async function requireUser(options: RequireOptions = {}): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.mustChangePassword && !options.allowMustChangePassword) redirect("/admin/ganti-password");
  if (options.role && user.role !== options.role) redirect("/admin");
  return user;
}

export const requireSuperAdmin = () => requireUser({ role: "SUPER_ADMIN" });
