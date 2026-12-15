"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { applicationSchema, type ApplicationInput } from "@/lib/validators/public-forms";
import { submitApplicationAction } from "@/server/public-forms/actions";
import { ConsentCheckbox, Honeypot, fieldError, usePublicForm } from "@/components/site/forms/form-kit";

const EMPTY: ApplicationInput = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  province: "",
  field: "",
  portfolioUrl: "",
  motivation: "",
  privacyConsent: false,
  directoryConsent: false,
  contactConsent: false,
  website: "",
};

export function ApplicationForm() {
  const { form, onSubmit, status, reset } = usePublicForm(applicationSchema, EMPTY, submitApplicationAction);
  const { register, formState, watch } = form;
  const err = (name: string) => fieldError(formState.errors, name);
  const directory = watch("directoryConsent");
  const successRef = useRef<HTMLDivElement>(null);

  // Pindahkan fokus ke pesan sukses agar pengguna keyboard/pembaca layar tahu formulir terkirim.
  useEffect(() => {
    if (status.kind === "success") successRef.current?.focus();
  }, [status.kind]);

  if (status.kind === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-card border border-border-subtle bg-white p-8 text-center shadow-card">
        <CheckCircle2 aria-hidden className="mx-auto size-12 text-prakovi-cyan" />
        <h2 className="mt-4 font-heading text-2xl font-bold text-prakovi-navy">Pendaftaran terkirim</h2>
        <p className="mx-auto mt-3 max-w-md text-text-muted">
          Terima kasih. Pengurus PRAKOVI akan meninjau pendaftaran Anda dan menghubungi melalui email yang Anda berikan.
        </p>
        <Button variant="secondary" className="mt-6" onClick={reset}>
          Kirim pendaftaran lain
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-10">
      <Honeypot registration={register("website")} />

      <fieldset className="space-y-5">
        <legend className="font-heading text-lg font-bold text-prakovi-navy">Data diri</legend>
        <Input label="Nama lengkap *" autoComplete="name" error={err("fullName")} {...register("fullName")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Email *" type="email" autoComplete="email" error={err("email")} {...register("email")} />
          <Input label="Telepon / WhatsApp" type="tel" autoComplete="tel" error={err("phone")} {...register("phone")} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Kota / kabupaten" autoComplete="address-level2" error={err("city")} {...register("city")} />
          <Input label="Provinsi" autoComplete="address-level1" error={err("province")} {...register("province")} />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="font-heading text-lg font-bold text-prakovi-navy">Profesi</legend>
        <Input
          label="Bidang praktik"
          hint="Mis. desain grafis, ilustrasi, fotografi, branding, UI/UX, motion."
          error={err("field")}
          {...register("field")}
        />
        <Input label="Tautan portofolio" type="url" placeholder="https://" error={err("portfolioUrl")} {...register("portfolioUrl")} />
        <Textarea label="Alasan bergabung" rows={4} error={err("motivation")} {...register("motivation")} />
      </fieldset>

      <fieldset className="space-y-4 rounded-card border border-border-subtle bg-white p-5 sm:p-6">
        <legend className="px-1 font-heading text-lg font-bold text-prakovi-navy">Persetujuan</legend>
        <ConsentCheckbox
          registration={register("privacyConsent")}
          error={err("privacyConsent")}
          label={
            <>
              Saya menyetujui pemrosesan data pribadi saya sesuai{" "}
              <Link href="/kebijakan-privasi" target="_blank" className="text-prakovi-magenta-text underline">
                Kebijakan Privasi
                <span className="sr-only"> (membuka tab baru)</span>
              </Link>{" "}
              untuk keperluan pendaftaran anggota. *
            </>
          }
        />
        <ConsentCheckbox
          registration={register("directoryConsent")}
          label="Opsional: saya bersedia profil saya ditampilkan di Direktori Anggota jika diterima."
          hint="Yang tampil hanya nama, bidang, kota, dan tautan portofolio. Bisa dicabut kapan saja dengan menghubungi sekretariat."
        />
        <ConsentCheckbox
          registration={register("contactConsent")}
          disabled={!directory}
          label="Opsional: email dan telepon saya juga boleh ditampilkan di direktori."
          hint={directory ? "Persetujuan terpisah. Jika tidak dicentang, kontak Anda tidak pernah tampil di situs." : "Aktif jika Anda bersedia tampil di direktori."}
        />
      </fieldset>

      {status.kind === "error" && <Alert tone="error">{status.message}</Alert>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? "Mengirim…" : "Kirim pendaftaran"}
        </Button>
        <p className="text-sm text-text-muted">* wajib diisi</p>
      </div>
    </form>
  );
}
