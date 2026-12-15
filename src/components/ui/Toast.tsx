"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type ToastTone = "success" | "error" | "info";
type ToastItem = { id: number; tone: ToastTone; message: string };

type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  /** Tampilkan hasil ActionResult: sukses → success (jika ada pesan), gagal → error. */
  result: (r: { ok: boolean; message?: string }) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  return ctx;
}

const DURATION_MS = 5000;
const MAX_VISIBLE = 4;

const styles: Record<ToastTone, { icon: typeof Info; accent: string; iconColor: string }> = {
  success: { icon: CheckCircle2, accent: "border-l-prakovi-cyan", iconColor: "text-prakovi-cyan-text" },
  error: { icon: XCircle, accent: "border-l-prakovi-magenta", iconColor: "text-prakovi-magenta-text" },
  info: { icon: Info, accent: "border-l-prakovi-gold", iconColor: "text-prakovi-gold-text" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = ++nextId.current;
      setItems((prev) => [...prev.slice(-(MAX_VISIBLE - 1)), { id, tone, message }]);
      // Error tetap tampil lebih lama agar sempat dibaca.
      timers.current.set(id, setTimeout(() => dismiss(id), tone === "error" ? DURATION_MS * 2 : DURATION_MS));
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (m) => push("success", m),
      error: (m) => push("error", m),
      info: (m) => push("info", m),
      result: (r) => {
        if (!r.ok) push("error", r.message ?? "Terjadi kesalahan.");
        else if (r.message) push("success", r.message);
      },
    }),
    [push],
  );

  const render = (tones: ToastTone[]) =>
    items
      .filter((t) => tones.includes(t.tone))
      .map((t) => {
        const { icon: Icon, accent, iconColor } = styles[t.tone];
        return (
          <div
            key={t.id}
            className={cn(
              "prakovi-toast pointer-events-auto flex items-start gap-3 rounded-card border border-l-4 border-border-subtle bg-prakovi-surface p-4 text-sm text-prakovi-navy shadow-card",
              accent,
            )}
          >
            <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", iconColor)} />
            <p className="flex-1 font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="-m-1 rounded-btn p-1 text-text-muted hover:text-prakovi-navy"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        );
      });

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Dua live region: error diumumkan segera (assertive), lainnya sopan (polite). */}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-stretch gap-2 sm:left-auto sm:w-96">
        <div role="status" aria-live="polite" className="flex flex-col gap-2">
          {render(["success", "info"])}
        </div>
        <div role="alert" aria-live="assertive" className="flex flex-col gap-2">
          {render(["error"])}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
