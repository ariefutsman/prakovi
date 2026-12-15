"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { contactSchema, type ContactInput } from "@/lib/validators/public-forms";
import { submitContactAction } from "@/server/public-forms/actions";
import { ConsentCheckbox, Honeypot, fieldError, usePublicForm } from "@/components/site/forms/form-kit";

const EMPTY: ContactInput = { name: "", email: "", subject: "", message: "", privacyConsent: false, website: "" };

export function ContactForm() {
  const { form, onSubmit, status, reset } = usePublicForm(contactSchema, EMPTY, submitContactAction);
  const { register, formState } = form;
  const err = (name: string) => fieldError(formState.errors, name);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status.kind === "success") successRef.current?.focus();
  }, [status.kind]);

  if (status.kind === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-card border border-border-subtle bg-white p-8 text-center shadow-card">
        <CheckCircle2 aria-hidden className="mx-auto size-10 text-prakovi-cyan" />
        <h3 className="mt-3 font-heading text-xl font-bold text-prakovi-navy">Pesan terkirim</h3>
        <p className="mt-2 text-text-muted">Terima kasih. Pengurus akan membalas melalui email Anda.</p>
        <Button variant="secondary" size="sm" className="mt-5" onClick={reset}>
          Kirim pesan lain
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5 rounded-card border border-border-subtle bg-white p-6 shadow-card sm:p-8">
      <Honeypot registration={register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Nama *" autoComplete="name" error={err("name")} {...register("name")} />
        <Input label="Email *" type="email" autoComplete="email" error={err("email")} {...register("email")} />
      </div>
      <Input label="Subjek" error={err("subject")} {...register("subject")} />
      <Textarea label="Pesan *" rows={5} error={err("message")} {...register("message")} />
      <ConsentCheckbox
        registration={register("privacyConsent")}
        error={err("privacyConsent")}
        label={
          <>
            Saya menyetujui data saya diproses untuk menanggapi pesan ini sesuai{" "}
            <Link href="/kebijakan-privasi" target="_blank" className="text-prakovi-magenta-text underline">
              Kebijakan Privasi
              <span className="sr-only"> (membuka tab baru)</span>
            </Link>
            . *
          </>
        }
      />
      {status.kind === "error" && <Alert tone="error">{status.message}</Alert>}
      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Mengirim…" : "Kirim pesan"}
      </Button>
    </form>
  );
}
