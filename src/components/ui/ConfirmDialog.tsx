"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ConfirmOptions = {
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" untuk aksi merusak (hapus, nonaktifkan). */
  tone?: "default" | "danger";
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/** Pengganti window.confirm(): `if (!(await confirm({ title: "Hapus?" }))) return;` */
export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm harus dipakai di dalam <ConfirmProvider>.");
  return ctx;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    resolver.current?.(false); // batalkan permintaan sebelumnya jika masih terbuka
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={options !== null}
        onClose={() => settle(false)}
        title={options?.title ?? ""}
        description={options?.description}
        size="sm"
        footer={
          <>
            {/* autoFocus pada "Batal": Enter tidak langsung menjalankan aksi berbahaya. */}
            <Button variant="secondary" size="sm" autoFocus onClick={() => settle(false)}>
              {options?.cancelLabel ?? "Batal"}
            </Button>
            <Button variant={options?.tone === "danger" ? "danger" : "primary"} size="sm" onClick={() => settle(true)}>
              {options?.confirmLabel ?? "Lanjutkan"}
            </Button>
          </>
        }
      />
    </ConfirmContext.Provider>
  );
}
