"use client";

import { useState, useTransition } from "react";
import type { Role } from "@/generated/prisma/enums";
import { changeRoleAction, resetPasswordAction, setUserActiveAction } from "@/server/users/actions";
import { Button } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { TempPasswordNotice } from "@/components/admin/TempPasswordNotice";

type Props = { id: string; name: string; email: string; role: Role; isActive: boolean; isSelf: boolean };

const ROLE_LABEL: Record<Role, string> = { SUPER_ADMIN: "Super Admin", EDITOR: "Editor" };

export function UserRowActions({ id, name, email, role, isActive, isSelf }: Props) {
  const [pending, startTransition] = useTransition();
  const [tempPassword, setTempPassword] = useState<string>();
  const confirm = useConfirm();
  const toast = useToast();

  if (isSelf) return <span className="text-sm text-text-muted">Akun Anda</span>;

  async function onRoleChange(select: HTMLSelectElement) {
    const next = select.value as Role;
    const ok = await confirm({
      title: `Ubah peran ${name}?`,
      description: `Peran akan diubah menjadi ${ROLE_LABEL[next]}. Pengguna perlu masuk kembali.`,
      confirmLabel: "Ubah peran",
    });
    if (!ok) {
      select.value = role;
      return;
    }
    startTransition(async () => {
      const r = await changeRoleAction(id, next);
      toast.result(r);
      if (!r.ok) select.value = role;
    });
  }

  async function onResetPassword() {
    const ok = await confirm({
      title: `Reset kata sandi ${name}?`,
      description: "Kata sandi sementara akan dibuat dan semua sesi aktif pengguna ini akan berakhir.",
      confirmLabel: "Reset kata sandi",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const r = await resetPasswordAction(id);
      if (r.ok) setTempPassword(r.data.tempPassword);
      else toast.error(r.message);
    });
  }

  async function onToggleActive() {
    const ok = await confirm({
      title: `${isActive ? "Nonaktifkan" : "Aktifkan"} akun ${name}?`,
      description: isActive
        ? "Pengguna tidak dapat masuk dan semua sesi aktifnya berakhir. Data yang dibuatnya tetap tersimpan."
        : "Pengguna dapat masuk kembali dengan kata sandinya.",
      confirmLabel: isActive ? "Nonaktifkan" : "Aktifkan",
      tone: isActive ? "danger" : "default",
    });
    if (!ok) return;
    startTransition(async () => toast.result(await setUserActiveAction(id, !isActive)));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`role-${id}`}>
          Peran {name}
        </label>
        <select
          id={`role-${id}`}
          defaultValue={role}
          disabled={pending}
          onChange={(e) => onRoleChange(e.currentTarget)}
          className="h-9 rounded-btn border border-border-subtle bg-prakovi-surface px-2 text-sm text-prakovi-navy"
        >
          <option value="EDITOR">Editor</option>
          <option value="SUPER_ADMIN">Super Admin</option>
        </select>
        <Button size="sm" variant="secondary" disabled={pending} onClick={onResetPassword}>
          Reset sandi
        </Button>
        <Button size="sm" variant={isActive ? "danger" : "primary"} disabled={pending} onClick={onToggleActive}>
          {isActive ? "Nonaktifkan" : "Aktifkan"}
        </Button>
      </div>
      {tempPassword && <TempPasswordNotice email={email} password={tempPassword} onClose={() => setTempPassword(undefined)} />}
    </div>
  );
}
