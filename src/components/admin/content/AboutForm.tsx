"use client";

import { aboutSchema, type AboutInput } from "@/lib/validators/content";
import { saveAboutAction } from "@/server/about/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";

export function AboutForm({ initial }: { initial: AboutInput }) {
  const form = useZodForm(aboutSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, saveAboutAction, { onSuccess: () => form.reset(form.getValues()) });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Textarea label="Sejarah singkat" rows={5} error={err("history")} {...register("history")} />
      <Textarea label="Visi" rows={3} error={err("vision")} {...register("vision")} />
      <Textarea label="Misi" rows={5} hint="Satu misi per baris; akan ditampilkan sebagai daftar." error={err("mission")} {...register("mission")} />
      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}
