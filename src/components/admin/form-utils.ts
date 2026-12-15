"use client";

import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import "@/lib/validators/zod-setup";
import type { ActionResult } from "@/lib/action-result";
import { useToast } from "@/components/ui/Toast";

/** useForm yang sadar tipe input vs output skema Zod (skema mengubah "" menjadi null, dsb.). */
export function useZodForm<S extends z.ZodType<FieldValues, FieldValues>>(schema: S, defaultValues: z.input<S>) {
  return useForm<z.input<S>, unknown, z.output<S>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- generik resolver zod v4 tidak dapat disimpulkan TS di sini
    resolver: zodResolver(schema as any),
    defaultValues: defaultValues as DefaultValues<z.input<S>>,
  });
}

/**
 * Submit form admin: validasi di klien (zodResolver), lalu kirim nilai MENTAH ke server action
 * (server memvalidasi ulang dengan skema yang sama). Error per field dari server dipasang ke form.
 */
export function useFormAction<T extends FieldValues, TOut, R = undefined>(
  form: UseFormReturn<T, unknown, TOut>,
  action: (values: T) => Promise<ActionResult<R>>,
  options: { onSuccess?: (result: ActionResult<R> & { ok: true }) => void } = {},
) {
  const toast = useToast();
  return form.handleSubmit(async () => {
    const result = await action(form.getValues());
    if (!result.ok) {
      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) form.setError(field as Path<T>, { message: messages[0] });
      }
      toast.error(result.message);
      return;
    }
    toast.result(result);
    options.onSuccess?.(result);
  });
}

/** Ambil pesan error field bertingkat, mis. "socialLinks.instagram". */
export function fieldError(errors: Record<string, unknown>, path: string): string | undefined {
  const node = path.split(".").reduce<unknown>((acc, key) => (acc as Record<string, unknown> | undefined)?.[key], errors);
  return (node as { message?: string } | undefined)?.message;
}
