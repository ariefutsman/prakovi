"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller } from "react-hook-form";
import { slugify } from "@/lib/slug";
import { postSchema, type PostInput } from "@/lib/validators/content";
import { savePostAction } from "@/server/posts/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { CheckboxField, StatusField } from "@/components/admin/fields";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/Input";

type Props = {
  id: string | null;
  initial: PostInput;
  categories: Array<{ id: string; name: string }>;
};

export function PostForm({ id, initial, categories }: Props) {
  const router = useRouter();
  const form = useZodForm(postSchema, initial);
  const { register, control, formState, setValue, getValues, watch } = form;
  // Slug mengikuti judul sampai pengguna mengubahnya sendiri (atau berita sudah punya slug).
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const onSubmit = useFormAction(form, (v) => savePostAction(id, v), {
    onSuccess: (r) => {
      form.reset(getValues());
      if (!id) router.replace(`/admin/berita/${r.data.id}`);
    },
  });
  const err = (p: string) => fieldError(formState.errors, p);
  const status = watch("status");

  const titleField = register("title");
  const slugField = register("slug");

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <Input
          label="Judul"
          error={err("title")}
          {...titleField}
          onChange={(e) => {
            titleField.onChange(e);
            if (!slugTouched) setValue("slug", slugify(e.target.value));
          }}
        />
        <Input
          label="Slug (alamat halaman)"
          hint="Huruf kecil, angka, dan tanda hubung. Hindari mengubah slug berita yang sudah terbit."
          error={err("slug")}
          {...slugField}
          onChange={(e) => {
            setSlugTouched(true);
            slugField.onChange(e);
          }}
        />
        <Textarea label="Ringkasan" rows={2} hint="Tampil di kartu berita dan pratinjau tautan (maks. 300 karakter)." error={err("excerpt")} {...register("excerpt")} />
        <Controller
          control={control}
          name="content"
          render={({ field }) => <RichTextEditor label="Isi berita" value={field.value} onChange={field.onChange} error={err("content")} />}
        />
      </div>

      <aside aria-label="Pengaturan terbit" className="space-y-4 lg:sticky lg:top-4 lg:self-start">
        <Card className="space-y-4 p-4">
          <StatusField registration={register("status")} />
          <Input
            label="Tanggal terbit (WIB)"
            type="datetime-local"
            hint={status === "PUBLISHED" ? "Kosong = sekarang. Isi tanggal mendatang untuk menjadwalkan." : "Opsional untuk draf."}
            error={err("publishedAt")}
            {...register("publishedAt")}
          />
          <CheckboxField label="Jadikan berita utama" hint="Tampil besar di beranda; menggantikan berita utama sebelumnya." registration={register("isFeatured")} />
          <Button type="submit" className="w-full" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Menyimpan…" : status === "PUBLISHED" ? "Simpan & terbitkan" : "Simpan draf"}
          </Button>
          {formState.isDirty && <p className="text-center text-xs text-text-muted">Ada perubahan yang belum disimpan.</p>}
        </Card>

        <Card className="space-y-4 p-4">
          <Select label="Kategori" error={err("categoryId")} {...register("categoryId")}>
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Controller
            control={control}
            name="coverUrl"
            render={({ field }) => (
              <MediaPicker
                label="Gambar sampul"
                value={field.value}
                error={err("coverUrl")}
                onChange={(url, alt) => {
                  field.onChange(url);
                  if (alt && !getValues("coverAlt")) setValue("coverAlt", alt, { shouldDirty: true });
                }}
              />
            )}
          />
          <Input label="Teks alternatif sampul" error={err("coverAlt")} {...register("coverAlt")} />
        </Card>
      </aside>
    </form>
  );
}
