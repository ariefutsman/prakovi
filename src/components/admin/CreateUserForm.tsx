"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserSchema, type CreateUserInput } from "@/lib/validators/auth";
import { createUserAction } from "@/server/users/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { TempPasswordNotice } from "@/components/admin/TempPasswordNotice";

export function CreateUserForm() {
  const [error, setError] = useState<string>();
  const [created, setCreated] = useState<{ email: string; password: string }>();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({ resolver: zodResolver(createUserSchema), defaultValues: { role: "EDITOR" } });

  const onSubmit = handleSubmit(async (values) => {
    setError(undefined);
    const result = await createUserAction(values);
    if (!result.ok) {
      setError(result.message);
      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) setFieldError(field as keyof CreateUserInput, { message: messages[0] });
      }
      return;
    }
    setCreated({ email: values.email, password: result.data.tempPassword });
    reset();
  });

  return (
    <div className="space-y-4">
      {created && (
        <TempPasswordNotice email={created.email} password={created.password} onClose={() => setCreated(undefined)} />
      )}
      <form onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-[1fr_1fr_12rem_auto] md:items-start">
        {error && <Alert tone="error" className="md:col-span-4">{error}</Alert>}
        <Input label="Nama" autoComplete="off" error={errors.name?.message} {...register("name")} />
        <Input label="Email" type="email" autoComplete="off" error={errors.email?.message} {...register("email")} />
        <Select label="Peran" error={errors.role?.message} {...register("role")}>
          <option value="EDITOR">Editor</option>
          <option value="SUPER_ADMIN">Super Admin</option>
        </Select>
        <Button type="submit" className="md:mt-7" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Tambah"}
        </Button>
      </form>
    </div>
  );
}
