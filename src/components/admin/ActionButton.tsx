"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import type { ActionResult } from "@/lib/action-result";
import { Button, type ButtonProps } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

type Props = Omit<ButtonProps, "onClick"> & {
  /** Server action yang sudah di-bind, mis. deleteFaqAction.bind(null, id). */
  action: () => Promise<ActionResult>;
  confirm?: { title: string; description?: string; confirmLabel?: string; tone?: "default" | "danger" };
};

/** Tombol aksi tunggal: (konfirmasi) → server action → toast. */
export function ActionButton({ action, confirm: confirmOptions, disabled, children, ...props }: Props) {
  const [pending, startTransition] = useTransition();
  const confirm = useConfirm();
  const toast = useToast();

  return (
    <Button
      {...props}
      disabled={disabled || pending}
      onClick={async () => {
        if (confirmOptions && !(await confirm(confirmOptions))) return;
        startTransition(async () => toast.result(await action()));
      }}
    >
      {children}
    </Button>
  );
}

/** Tombol hapus ikon standar untuk baris daftar. */
export function DeleteButton({ action, itemLabel, description }: { action: () => Promise<ActionResult>; itemLabel: string; description?: string }) {
  return (
    <ActionButton
      variant="ghost"
      size="sm"
      className="text-prakovi-magenta-text"
      aria-label={`Hapus ${itemLabel}`}
      action={action}
      confirm={{ title: `Hapus "${itemLabel}"?`, description: description ?? "Data yang dihapus tidak dapat dikembalikan.", confirmLabel: "Hapus", tone: "danger" }}
    >
      <Trash2 aria-hidden className="size-4" />
    </ActionButton>
  );
}
