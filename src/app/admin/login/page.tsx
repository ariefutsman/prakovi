import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Masuk" };

const NOTICES: Record<string, string> = {
  "password-changed": "Kata sandi berhasil diganti. Silakan masuk kembali.",
};

async function LoginFormWithParams({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const params = await searchParams;
  const callbackUrl = typeof params.callbackUrl === "string" ? params.callbackUrl : undefined;
  const status = typeof params.status === "string" ? params.status : undefined;
  return <LoginForm callbackUrl={callbackUrl} notice={status ? NOTICES[status] : undefined} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-card border border-border-subtle bg-prakovi-surface p-8 shadow-card">
        <Image
          src="/brand/logo-prakovi-vertical.svg"
          alt="PRAKOVI"
          width={1100}
          height={1000}
          priority
          className="mx-auto h-auto w-40"
        />
        <h1 className="mt-6 text-center text-card">Masuk ke Admin</h1>
        <p className="mt-1 mb-6 text-center text-sm text-text-muted">Khusus pengurus PRAKOVI.</p>
        <Suspense fallback={<LoginForm />}>
          <LoginFormWithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
