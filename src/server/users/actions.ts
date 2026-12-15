"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { generateTempPassword, hashPassword } from "@/lib/password";
import { createUserSchema, roleSchema, userIdSchema } from "@/lib/validators/auth";
import { GENERIC_ERROR, type ActionResult } from "@/lib/action-result";
import { requireSuperAdmin } from "@/server/auth/session";
import { Prisma } from "@/generated/prisma/client";

// Semua action di sini hanya untuk SUPER_ADMIN (dicek di server, bukan dari klien).

type TempPassword = { tempPassword: string };

async function countOtherActiveSuperAdmins(excludeId: string) {
  return prisma.user.count({ where: { role: "SUPER_ADMIN", isActive: true, id: { not: excludeId } } });
}

export async function createUserAction(input: unknown): Promise<ActionResult<TempPassword>> {
  await requireSuperAdmin();
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const tempPassword = generateTempPassword();
  try {
    await prisma.user.create({
      data: { ...parsed.data, passwordHash: await hashPassword(tempPassword), mustChangePassword: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "Periksa kembali isian Anda.", fieldErrors: { email: ["Email sudah terdaftar."] } };
    }
    console.error("[createUserAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/pengguna");
  return { ok: true, message: "Pengguna berhasil ditambahkan.", data: { tempPassword } };
}

export async function resetPasswordAction(userId: unknown): Promise<ActionResult<TempPassword>> {
  const me = await requireSuperAdmin();
  const id = userIdSchema.safeParse(userId);
  if (!id.success) return { ok: false, message: "Pengguna tidak ditemukan." };
  if (id.data === me.id) return { ok: false, message: "Ganti kata sandi Anda sendiri lewat menu Ganti Kata Sandi." };

  const tempPassword = generateTempPassword();
  try {
    await prisma.user.update({
      where: { id: id.data },
      data: { passwordHash: await hashPassword(tempPassword), mustChangePassword: true, sessionVersion: { increment: 1 } },
    });
  } catch (error) {
    console.error("[resetPasswordAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/pengguna");
  return { ok: true, message: "Kata sandi direset.", data: { tempPassword } };
}

export async function setUserActiveAction(userId: unknown, isActive: unknown): Promise<ActionResult> {
  const me = await requireSuperAdmin();
  const id = userIdSchema.safeParse(userId);
  if (!id.success || typeof isActive !== "boolean") return { ok: false, message: "Permintaan tidak valid." };
  if (id.data === me.id) return { ok: false, message: "Anda tidak dapat menonaktifkan akun sendiri." };

  try {
    const target = await prisma.user.findUnique({ where: { id: id.data }, select: { role: true } });
    if (!target) return { ok: false, message: "Pengguna tidak ditemukan." };
    if (!isActive && target.role === "SUPER_ADMIN" && (await countOtherActiveSuperAdmins(id.data)) === 0) {
      return { ok: false, message: "Harus ada minimal satu Super Admin aktif." };
    }
    await prisma.user.update({ where: { id: id.data }, data: { isActive, sessionVersion: { increment: 1 } } });
  } catch (error) {
    console.error("[setUserActiveAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/pengguna");
  return { ok: true, message: isActive ? "Akun diaktifkan." : "Akun dinonaktifkan." };
}

export async function changeRoleAction(userId: unknown, role: unknown): Promise<ActionResult> {
  const me = await requireSuperAdmin();
  const id = userIdSchema.safeParse(userId);
  const newRole = roleSchema.safeParse(role);
  if (!id.success || !newRole.success) return { ok: false, message: "Permintaan tidak valid." };
  if (id.data === me.id) return { ok: false, message: "Anda tidak dapat mengubah peran sendiri." };

  try {
    const target = await prisma.user.findUnique({ where: { id: id.data }, select: { role: true, isActive: true } });
    if (!target) return { ok: false, message: "Pengguna tidak ditemukan." };
    if (target.role === newRole.data) return { ok: true };
    if (target.role === "SUPER_ADMIN" && target.isActive && (await countOtherActiveSuperAdmins(id.data)) === 0) {
      return { ok: false, message: "Harus ada minimal satu Super Admin aktif." };
    }
    await prisma.user.update({ where: { id: id.data }, data: { role: newRole.data, sessionVersion: { increment: 1 } } });
  } catch (error) {
    console.error("[changeRoleAction]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
  revalidatePath("/admin/pengguna");
  return { ok: true, message: "Peran diperbarui." };
}
