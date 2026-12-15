"use client";

import { saveMemberProfileAction } from "@/server/directory/actions";
import { memberProfileSchema, type MemberProfileInput } from "@/lib/validators/content";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { CheckboxField } from "@/components/admin/fields";
import { FormModal, FormModalFooter } from "@/components/admin/FormModal";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";

const EMPTY: MemberProfileInput = {
  displayName: "",
  field: "",
  city: "",
  portfolioUrl: "",
  publicConsent: false,
  showContactConsent: false,
  contactEmail: "",
  contactPhone: "",
};

export function MemberProfileFormButton({ id, initial, fields }: { id?: string; initial?: MemberProfileInput; fields: string[] }) {
  return (
    <FormModal
      mode={id ? "edit" : "create"}
      size="lg"
      title={id ? "Edit profil anggota" : "Tambah profil anggota"}
      triggerLabel={id ? `Edit ${initial?.displayName}` : "Tambah profil"}
    >
      {(close) => <Body id={id ?? null} initial={initial ?? EMPTY} fields={fields} close={close} />}
    </FormModal>
  );
}

function Body({ id, initial, fields, close }: { id: string | null; initial: MemberProfileInput; fields: string[]; close: () => void }) {
  const form = useZodForm(memberProfileSchema, initial);
  const { register, formState, watch } = form;
  const onSubmit = useFormAction(form, (v) => saveMemberProfileAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  const showContact = watch("showContactConsent");

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nama tampilan" error={err("displayName")} {...register("displayName")} />
        <Input label="Bidang" list="member-fields" hint="Mis. Desain Grafis, Ilustrasi, Fotografi." error={err("field")} {...register("field")} />
        <datalist id="member-fields">
          {fields.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
        <Input label="Kota" error={err("city")} {...register("city")} />
        <Input label="Tautan portofolio" type="url" placeholder="https://" error={err("portfolioUrl")} {...register("portfolioUrl")} />
      </div>

      <fieldset className="space-y-4 rounded-card border border-border-subtle p-4">
        <legend className="px-1 font-heading text-sm font-bold text-prakovi-navy">Persetujuan anggota (UU PDP)</legend>
        <Alert tone="info">
          Centang hanya jika anggota sudah memberi persetujuan <strong>eksplisit</strong> (tertulis/formulir). Simpan bukti persetujuannya.
        </Alert>
        <CheckboxField
          registration={register("publicConsent")}
          label="Setuju profil ditampilkan di Direktori Anggota"
          hint="Yang tampil: nama, bidang, kota, dan tautan portofolio."
        />
        <CheckboxField
          registration={register("showContactConsent")}
          label="Setuju kontak (email/telepon) ikut ditampilkan"
          hint="Persetujuan terpisah. Tanpa ini, email dan telepon tidak pernah tampil di situs."
        />
        {err("showContactConsent") && (
          <p role="alert" className="text-sm text-prakovi-magenta-text">
            {err("showContactConsent")}
          </p>
        )}
        {showContact && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email publik" type="email" error={err("contactEmail")} {...register("contactEmail")} />
            <Input label="Telepon publik" error={err("contactPhone")} {...register("contactPhone")} />
          </div>
        )}
      </fieldset>

      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}
