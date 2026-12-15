"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller } from "react-hook-form";
import { artworkSchema, type ArtworkInput } from "@/lib/validators/content";
import { createArtworkDraftAction, saveArtworkAction } from "@/server/artworks/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { StatusField } from "@/components/admin/fields";
import { FormModal, FormModalFooter } from "@/components/admin/FormModal";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { Alert } from "@/components/ui/Alert";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

type BodyProps = { id: string | null; initial: ArtworkInput; categories: string[]; close: () => void };

function ArtworkBody({ id, initial, categories, close }: BodyProps) {
  const form = useZodForm(artworkSchema, initial);
  const { register, control, formState, getValues, setValue } = form;
  const onSubmit = useFormAction(form, (v) => saveArtworkAction(id, v), { onSuccess: close });
  const err = (p: string) => fieldError(formState.errors, p);
  const listId = useId();

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <MediaPicker
            label="Gambar karya"
            value={field.value}
            error={err("imageUrl")}
            onChange={(url, alt) => {
              field.onChange(url);
              if (alt && !getValues("imageAlt")) setValue("imageAlt", alt, { shouldDirty: true });
            }}
          />
        )}
      />
      <Input label="Judul karya" error={err("title")} {...register("title")} />
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Perupa" error={err("artist")} {...register("artist")} />
        <Input label="Tahun" type="number" inputMode="numeric" error={err("year")} {...register("year")} />
      </div>
      <Input
        label="Kategori"
        list={listId}
        hint="Pilih yang sudah ada atau ketik kategori baru (mis. Ilustrasi, Fotografi)."
        error={err("category")}
        {...register("category")}
      />
      <datalist id={listId}>
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <Input
        label="Teks alternatif"
        hint="Jelaskan isi visual karya untuk pembaca layar. Wajib sebelum tayang."
        error={err("imageAlt")}
        {...register("imageAlt")}
      />
      <StatusField registration={register("status")} hint="Karya tayang wajib memiliki perupa, kategori, dan teks alternatif." />
      <FormModalFooter onCancel={close} submitting={formState.isSubmitting} />
    </form>
  );
}

export function ArtworkFormButton({ id, initial, categories }: { id?: string; initial?: ArtworkInput; categories: string[] }) {
  return (
    <FormModal
      mode={id ? "edit" : "create"}
      size="lg"
      title={id ? "Edit karya" : "Tambah karya"}
      triggerLabel={id ? `Edit ${initial?.title}` : "Tambah karya"}
      triggerVariant={id ? undefined : "secondary"}
    >
      {(close) => (
        <ArtworkBody
          id={id ?? null}
          categories={categories}
          initial={initial ?? { title: "", artist: "", category: "", year: "", imageUrl: "", imageAlt: "", status: "DRAFT" }}
          close={close}
        />
      )}
    </FormModal>
  );
}

/** Unggah banyak gambar sekaligus → masing-masing menjadi karya draf. */
export function ArtworkBulkUpload({ maxBytes }: { maxBytes: number }) {
  const router = useRouter();
  const toast = useToast();
  const [created, setCreated] = useState(0);

  return (
    <div className="space-y-3">
      {created > 0 && (
        <Alert tone="success">
          {created} karya draf dibuat. Lengkapi perupa, kategori, dan teks alternatif lalu ubah status menjadi Tayang.
        </Alert>
      )}
      <MediaUploader
        maxBytes={maxBytes}
        onUploaded={async (asset) => {
          if (!asset.mimeType.startsWith("image/")) return;
          const r = await createArtworkDraftAction({
            imageUrl: asset.url,
            originalName: asset.originalName,
            imageAlt: asset.alt ?? "",
          });
          if (r.ok) {
            setCreated((n) => n + 1);
            router.refresh();
          } else toast.error(`${asset.originalName}: ${r.message}`);
        }}
      />
    </div>
  );
}
