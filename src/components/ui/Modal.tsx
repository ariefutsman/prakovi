"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  /** Tutup saat klik area gelap di luar modal (default: ya). */
  dismissOnBackdrop?: boolean;
};

const widths = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-3xl" } as const;

/**
 * Modal berbasis <dialog> native + showModal(): fokus otomatis terkunci di dalam modal,
 * konten lain menjadi inert, Esc menutup, dan fokus kembali ke pemicu saat ditutup.
 */
export function Modal({ open, onClose, title, description, children, footer, size = "md", dismissOnBackdrop = true }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      // Esc memicu "cancel": kendalikan lewat state agar konsisten dengan prop `open`.
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (dismissOnBackdrop && e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "prakovi-dialog m-auto w-[calc(100%-2rem)] rounded-card border border-border-subtle bg-prakovi-surface p-0 text-text-body shadow-card",
        widths[size],
      )}
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 rounded-btn p-1.5 text-text-muted hover:bg-border-subtle hover:text-prakovi-navy"
        >
          <X aria-hidden className="size-5" />
        </button>
        <h2 id={titleId} className="pr-8 text-card">
          {title}
        </h2>
        {description && (
          <div id={descId} className="mt-2 text-sm text-text-body">
            {description}
          </div>
        )}
        {children && <div className="mt-4">{children}</div>}
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </dialog>
  );
}
