"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validators/auth";
import { changePasswordAction } from "@/server/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export function ChangePasswordForm() {
  const [error, setError] = useState<string>();
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setError(undefined);
    const result = await changePasswordAction(values);
    if (result && !result.ok) {
      setError(result.message);
      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) setFieldError(field as keyof ChangePasswordInput, { message: messages[0] });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error && <Alert tone="error">{error}</Alert>}
      <Input
        label="Kata sandi saat ini"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <Input
        label="Kata sandi baru"
        type="password"
        autoComplete="new-password"
        hint="Minimal 12 karakter. Gunakan frasa yang mudah diingat namun sulit ditebak."
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <Input
        label="Ulangi kata sandi baru"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan…" : "Simpan kata sandi"}
      </Button>
    </form>
  );
}
