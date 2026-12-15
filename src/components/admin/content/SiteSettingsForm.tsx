"use client";

import { Controller } from "react-hook-form";
import { SOCIAL_LABELS, siteSettingSchema, type SiteSettingInput, type SocialKey } from "@/lib/validators/content";
import { saveSiteSettingAction } from "@/server/settings/actions";
import { fieldError, useFormAction, useZodForm } from "@/components/admin/form-utils";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";

function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <Card as="section" className="space-y-4 p-5 md:p-6">
      <div>
        <h2 className="text-card">{title}</h2>
        {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
      </div>
      {children}
    </Card>
  );
}

export function SiteSettingsForm({ initial }: { initial: SiteSettingInput }) {
  const form = useZodForm(siteSettingSchema, initial);
  const {
    register,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const onSubmit = useFormAction(form, saveSiteSettingAction, { onSuccess: () => form.reset(form.getValues()) });
  const err = (path: string) => fieldError(errors, path);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Group title="Identitas">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Nama situs" error={err("siteName")} {...register("siteName")} />
          <Input label="Tagline" error={err("tagline")} {...register("tagline")} />
        </div>
      </Group>

      <Group title="Hero (bagian teratas beranda)">
        <Input label="Eyebrow" hint="Teks kecil di atas judul." error={err("heroEyebrow")} {...register("heroEyebrow")} />
        <Input label="Judul utama" error={err("heroHeadline")} {...register("heroHeadline")} />
        <Textarea label="Sub-judul" rows={3} error={err("heroSubheadline")} {...register("heroSubheadline")} />
      </Group>

      <Group title="Kontak & sekretariat" description="Tampil di bagian Kontak dan footer.">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Email" type="email" error={err("contactEmail")} {...register("contactEmail")} />
          <Input label="Telepon / WhatsApp" error={err("contactPhone")} {...register("contactPhone")} />
        </div>
        <Textarea label="Alamat sekretariat" rows={3} error={err("address")} {...register("address")} />
      </Group>

      <Group title="Media sosial" description="Kosongkan yang tidak dipakai. Gunakan alamat lengkap (https://...).">
        <div className="grid gap-4 md:grid-cols-2">
          {(Object.keys(SOCIAL_LABELS) as SocialKey[]).map((key) => (
            <Input
              key={key}
              label={SOCIAL_LABELS[key]}
              type="url"
              placeholder="https://"
              error={err(`socialLinks.${key}`)}
              {...register(`socialLinks.${key}`)}
            />
          ))}
        </div>
      </Group>

      <Group title="SEO & berbagi" description="Judul dan deskripsi default untuk mesin pencari dan pratinjau tautan.">
        <Input label="Judul SEO" hint="Maksimal 70 karakter." error={err("seoTitle")} {...register("seoTitle")} />
        <Textarea label="Deskripsi SEO" rows={2} hint="Maksimal 160 karakter." error={err("seoDescription")} {...register("seoDescription")} />
        <div className="grid gap-4 md:grid-cols-2">
          <Controller
            control={control}
            name="logoUrl"
            render={({ field }) => (
              <MediaPicker
                label="Logo (opsional)"
                hint="Kosongkan untuk memakai logo bawaan."
                value={field.value}
                onChange={(url) => field.onChange(url)}
                error={err("logoUrl")}
              />
            )}
          />
          <Controller
            control={control}
            name="ogImageUrl"
            render={({ field }) => (
              <MediaPicker
                label="Gambar Open Graph"
                hint="Ideal 1200×630 px. Kosongkan untuk memakai gambar bawaan."
                value={field.value}
                onChange={(url) => field.onChange(url)}
                error={err("ogImageUrl")}
              />
            )}
          />
        </div>
      </Group>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-border-subtle bg-prakovi-canvas/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan pengaturan"}
        </Button>
        {isDirty && <span className="text-sm text-text-muted">Ada perubahan yang belum disimpan.</span>}
      </div>
    </form>
  );
}
