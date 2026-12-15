"use client";

import { statSchema, type StatInput } from "@/lib/validators/content";
import { saveStatAction } from "@/server/stats/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { CheckboxField } from "@/components/admin/fields";
import { FormModal, FormModalFooter } from "@/components/admin/FormModal";
import { Input } from "@/components/ui/Input";

function StatFormBody({ id, initial, close }: { id: string | null; initial: StatInput; close: () => void }) {
  const form = useZodForm(statSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => saveStatAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Angka / nilai" hint='Teks bebas, mis. "1.500+" atau "BNSP".' error={err("value")} {...register("value")} />
      <Input label="Label" hint='Mis. "Anggota Terdaftar".' error={err("label")} {...register("label")} />
      <CheckboxField label="Tampilkan di situs" registration={register("isVisible")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function StatFormButton({ id, initial }: { id?: string; initial?: StatInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} title={id ? "Edit statistik" : "Tambah statistik"} triggerLabel={id ? `Edit ${initial?.label}` : "Tambah statistik"}>
      {(close) => <StatFormBody id={id ?? null} initial={initial ?? { value: "", label: "", isVisible: true }} close={close} />}
    </FormModal>
  );
}
