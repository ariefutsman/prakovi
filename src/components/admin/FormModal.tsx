"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

type Props = {
  title: string;
  /** "create" = tombol Tambah, "edit" = tombol ikon Edit. */
  mode: "create" | "edit";
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  /** Render isi form; panggil close() setelah berhasil menyimpan. */
  children: (close: () => void) => React.ReactNode;
};

/** Tombol pemicu + modal berisi form (dipakai modul konten ber-daftar). */
export function FormModal({ title, mode, triggerLabel, triggerVariant, size = "md", children }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      {mode === "create" ? (
        <Button variant={triggerVariant ?? "primary"} onClick={() => setOpen(true)}>
          <Plus aria-hidden className="size-4" /> {triggerLabel}
        </Button>
      ) : (
        <Button variant={triggerVariant ?? "ghost"} size="sm" onClick={() => setOpen(true)} aria-label={triggerLabel}>
          <Pencil aria-hidden className="size-4" /> <span className="hidden sm:inline">Edit</span>
        </Button>
      )}
      {/* Form hanya dirender saat terbuka agar nilai awal selalu segar dari server. */}
      <Modal open={open} onClose={close} title={title} size={size} dismissOnBackdrop={false}>
        {open && children(close)}
      </Modal>
    </>
  );
}

/** Baris tombol simpan/batal di bagian bawah form modal. */
export function FormModalFooter({ onCancel, submitting, submitLabel = "Simpan" }: { onCancel: () => void; submitting: boolean; submitLabel?: string }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <Button variant="secondary" size="sm" onClick={onCancel}>
        Batal
      </Button>
      <Button type="submit" size="sm" disabled={submitting}>
        {submitting ? "Menyimpan…" : submitLabel}
      </Button>
    </div>
  );
}
