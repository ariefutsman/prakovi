"use client";

// Form modal untuk modul konten ber-daftar: Pilar, Program, Pengurus, Mitra, FAQ.

import { Controller, type FieldValues, type Path, type PathValue, type UseFormReturn } from "react-hook-form";
import {
  BOARD_GROUP_LABELS,
  BOARD_GROUPS,
  PILLAR_ICONS,
  boardMemberSchema,
  faqSchema,
  partnerSchema,
  pillarSchema,
  programSchema,
  type BoardMemberInput,
  type FaqInput,
  type PartnerInput,
  type PillarInput,
  type ProgramInput,
} from "@/lib/validators/content";
import { saveBoardMemberAction } from "@/server/board/actions";
import { saveFaqAction } from "@/server/faqs/actions";
import { savePartnerAction } from "@/server/partners/actions";
import { savePillarAction } from "@/server/pillars/actions";
import { saveProgramAction } from "@/server/programs/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { AccentField, StatusField } from "@/components/admin/fields";
import { FormModal, FormModalFooter } from "@/components/admin/FormModal";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Input, Select, Textarea } from "@/components/ui/Input";

type BodyProps<T> = { id: string | null; initial: T; close: () => void };

/** MediaPicker terhubung ke form; alt dari Media Library mengisi field alt jika masih kosong. */
function ImageField<T extends FieldValues, TOut>({
  form,
  name,
  altName,
  label,
  hint,
}: {
  form: UseFormReturn<T, unknown, TOut>;
  name: Path<T>;
  altName?: Path<T>;
  label: string;
  hint?: string;
}) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <MediaPicker
          label={label}
          hint={hint}
          value={field.value as string | null}
          error={fieldError(form.formState.errors, name)}
          onChange={(url, alt) => {
            field.onChange(url);
            if (altName && alt && !form.getValues(altName)) form.setValue(altName, alt as PathValue<T, Path<T>>, { shouldDirty: true });
          }}
        />
      )}
    />
  );
}

// ---------- Pilar ----------

const ICON_LABELS: Record<(typeof PILLAR_ICONS)[number], string> = {
  shield: "Perisai (advokasi)",
  badge: "Lencana (sertifikasi)",
  network: "Jaringan (kolaborasi)",
  megaphone: "Megafon",
  pen: "Pena vektor",
  aperture: "Rana kamera",
};

function PillarBody({ id, initial, close }: BodyProps<PillarInput>) {
  const form = useZodForm(pillarSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => savePillarAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Judul pilar" error={err("title")} {...register("title")} />
      <Textarea label="Deskripsi" rows={3} error={err("description")} {...register("description")} />
      <Select label="Ikon" error={err("icon")} {...register("icon")}>
        {PILLAR_ICONS.map((i) => (
          <option key={i} value={i}>
            {ICON_LABELS[i]}
          </option>
        ))}
      </Select>
      <AccentField registration={register("accent")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function PillarFormButton({ id, initial }: { id?: string; initial?: PillarInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} title={id ? "Edit pilar" : "Tambah pilar"} triggerLabel={id ? `Edit ${initial?.title}` : "Tambah pilar"}>
      {(close) => (
        <PillarBody id={id ?? null} initial={initial ?? { title: "", description: "", icon: "shield", accent: "CYAN" }} close={close} />
      )}
    </FormModal>
  );
}

// ---------- Program ----------

function ProgramBody({ id, initial, close }: BodyProps<ProgramInput>) {
  const form = useZodForm(programSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => saveProgramAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Judul program" error={err("title")} {...register("title")} />
      <Textarea label="Ringkasan" rows={2} hint="Tampil di kartu beranda (maks. 300 karakter)." error={err("summary")} {...register("summary")} />
      <Textarea label="Deskripsi lengkap" rows={5} error={err("description")} {...register("description")} />
      <ImageField form={form} name="imageUrl" altName="imageAlt" label="Gambar (opsional)" />
      <Input label="Teks alternatif gambar" error={err("imageAlt")} {...register("imageAlt")} />
      <AccentField registration={register("accent")} />
      <StatusField registration={register("status")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function ProgramFormButton({ id, initial }: { id?: string; initial?: ProgramInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} size="lg" title={id ? "Edit program" : "Tambah program"} triggerLabel={id ? `Edit ${initial?.title}` : "Tambah program"}>
      {(close) => (
        <ProgramBody
          id={id ?? null}
          initial={initial ?? { title: "", summary: "", description: "", imageUrl: "", imageAlt: "", accent: "CYAN", status: "DRAFT" }}
          close={close}
        />
      )}
    </FormModal>
  );
}

// ---------- Pengurus / Dewan Pakar ----------

function BoardBody({ id, initial, close }: BodyProps<BoardMemberInput>) {
  const form = useZodForm(boardMemberSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => saveBoardMemberAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Nama lengkap" error={err("name")} {...register("name")} />
        <Input label="Jabatan" error={err("position")} {...register("position")} />
      </div>
      <Select label="Kelompok" error={err("group")} {...register("group")}>
        {BOARD_GROUPS.map((g) => (
          <option key={g} value={g}>
            {BOARD_GROUP_LABELS[g]}
          </option>
        ))}
      </Select>
      <ImageField form={form} name="photoUrl" altName="photoAlt" label="Foto" hint="Gunakan foto dengan izin yang bersangkutan." />
      <Input label="Teks alternatif foto" hint="Mis. “Foto [nama], [jabatan]”." error={err("photoAlt")} {...register("photoAlt")} />
      <AccentField registration={register("accent")} label="Warna bentuk geometris latar" />
      <StatusField registration={register("status")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function BoardMemberFormButton({ id, initial }: { id?: string; initial?: BoardMemberInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} size="lg" title={id ? "Edit pengurus" : "Tambah pengurus"} triggerLabel={id ? `Edit ${initial?.name}` : "Tambah pengurus"}>
      {(close) => (
        <BoardBody
          id={id ?? null}
          initial={initial ?? { name: "", position: "", group: "PENGURUS", photoUrl: "", photoAlt: "", accent: "CYAN", status: "DRAFT" }}
          close={close}
        />
      )}
    </FormModal>
  );
}

// ---------- Mitra ----------

function PartnerBody({ id, initial, close }: BodyProps<PartnerInput>) {
  const form = useZodForm(partnerSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => savePartnerAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Nama mitra" error={err("name")} {...register("name")} />
      <ImageField form={form} name="logoUrl" label="Logo" hint="Gunakan logo dengan izin mitra. SVG atau PNG berlatar transparan." />
      <Input label="Situs web" type="url" placeholder="https://" error={err("websiteUrl")} {...register("websiteUrl")} />
      <StatusField registration={register("status")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function PartnerFormButton({ id, initial }: { id?: string; initial?: PartnerInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} title={id ? "Edit mitra" : "Tambah mitra"} triggerLabel={id ? `Edit ${initial?.name}` : "Tambah mitra"}>
      {(close) => <PartnerBody id={id ?? null} initial={initial ?? { name: "", logoUrl: "", websiteUrl: "", status: "DRAFT" }} close={close} />}
    </FormModal>
  );
}

// ---------- FAQ ----------

function FaqBody({ id, initial, close }: BodyProps<FaqInput>) {
  const form = useZodForm(faqSchema, initial);
  const { register, formState } = form;
  const onSubmit = useFormAction(form, (v) => saveFaqAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Pertanyaan" error={err("question")} {...register("question")} />
      <Textarea label="Jawaban" rows={6} hint="Teks biasa; baris baru dipertahankan." error={err("answer")} {...register("answer")} />
      <StatusField registration={register("status")} />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function FaqFormButton({ id, initial }: { id?: string; initial?: FaqInput }) {
  return (
    <FormModal mode={id ? "edit" : "create"} size="lg" title={id ? "Edit FAQ" : "Tambah FAQ"} triggerLabel={id ? `Edit ${initial?.question}` : "Tambah FAQ"}>
      {(close) => <FaqBody id={id ?? null} initial={initial ?? { question: "", answer: "", status: "DRAFT" }} close={close} />}
    </FormModal>
  );
}
