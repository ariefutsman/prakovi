"use client";

import { useId, useState, type ReactNode } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import "@/lib/validators/zod-setup";
import type { ActionResult } from "@/lib/action-result";

/**
 * Formulir publik: validasi di klien, kirim nilai mentah ke server action (divalidasi ulang di server),
 * pasang error per field dari server, dan simpan pesan umum untuk ditampilkan di dalam formulir.
 */
export function usePublicForm<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
  defaultValues: z.input<S>,
  action: (values: z.input<S>) => Promise<ActionResult>,
) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- generik resolver zod v4 tidak dapat disimpulkan TS di sini
    resolver: zodResolver(schema as any),
    defaultValues: defaultValues as DefaultValues<z.input<S>>,
  });
  const [status, setStatus] = useState<{ kind: "idle" } | { kind: "error"; message: string } | { kind: "success" }>({ kind: "idle" });

  const onSubmit = form.handleSubmit(
    async () => {
      setStatus({ kind: "idle" });
      try {
        const result = await action(form.getValues());
        if (!result.ok) {
          for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
            if (messages?.[0]) form.setError(field as Path<z.input<S>>, { message: messages[0] });
          }
          setStatus({ kind: "error", message: result.message ?? "Periksa kembali isian Anda." });
          return;
        }
        form.reset();
        setStatus({ kind: "success" });
      } catch {
        setStatus({ kind: "error", message: "Gagal terhubung ke server. Periksa koneksi Anda lalu coba lagi." });
      }
    },
    () => setStatus({ kind: "error", message: "Periksa kembali isian yang ditandai." }),
  );

  return { form, onSubmit, status, reset: () => setStatus({ kind: "idle" }) };
}

/** Kolom jebakan bot: tersembunyi dari pengguna dan pembaca layar, tidak bisa difokus dengan Tab. */
export function Honeypot({ registration }: { registration: UseFormRegisterReturn }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
      <label>
        Situs web (jangan diisi)
        <input type="text" tabIndex={-1} autoComplete="off" {...registration} />
      </label>
    </div>
  );
}

export function ConsentCheckbox({
  registration,
  label,
  hint,
  error,
  disabled,
}: {
  registration: UseFormRegisterReturn;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className="mt-1 size-5 shrink-0 accent-prakovi-navy disabled:opacity-50"
        {...registration}
      />
      <div>
        <label htmlFor={id} className={disabled ? "text-sm font-semibold text-text-muted" : "text-sm font-semibold text-prakovi-navy"}>
          {label}
        </label>
        {hint && !error && (
          <p id={`${id}-hint`} className="mt-0.5 text-sm text-text-muted">
            {hint}
          </p>
        )}
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-0.5 text-sm text-prakovi-magenta-text">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function fieldError(errors: Record<string, unknown>, name: string): string | undefined {
  const e = errors[name] as { message?: unknown } | undefined;
  return typeof e?.message === "string" ? e.message : undefined;
}
