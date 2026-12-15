"use client";

import { postCategorySchema, type PostCategoryInput } from "@/lib/validators/content";
import { savePostCategoryAction } from "@/server/posts/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { AccentField } from "@/components/admin/fields";
import { FormModal, FormModalFooter } from "@/components/admin/FormModal";
import { Input } from "@/components/ui/Input";

function Body({ id, initial, close }: { id: string | null; initial: PostCategoryInput; close: () => void }) {
  const form = useZodForm(postCategorySchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => savePostCategoryAction(id, v), { onSuccess: close });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Nama kategori" error={fieldError(formState.errors, "name")} {...register("name")} />
      <AccentField registration={register("accent")} label="Warna badge" />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function PostCategoryFormButton({ id, initial }: { id?: string; initial?: PostCategoryInput }) {
  return (
    <FormModal
      mode={id ? "edit" : "create"}
      title={id ? "Edit kategori" : "Tambah kategori"}
      triggerLabel={id ? `Edit ${initial?.name}` : "Tambah kategori"}
      triggerVariant={id ? undefined : "secondary"}
    >
      {(close) => <Body id={id ?? null} initial={initial ?? { name: "", accent: "CYAN" }} close={close} />}
    </FormModal>
  );
}
