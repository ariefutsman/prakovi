import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { Alert } from "@/components/ui/Alert";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Ganti Kata Sandi" };

export default async function ChangePasswordPage() {
  const user = await requireUser({ allowMustChangePassword: true });

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-section">Ganti kata sandi</h1>
        <p className="mt-1 text-text-muted">Setelah disimpan, Anda akan diminta masuk kembali.</p>
      </div>
      {user.mustChangePassword && (
        <Alert tone="info">Demi keamanan, ganti kata sandi sementara Anda sebelum melanjutkan.</Alert>
      )}
      <div className="rounded-card border border-border-subtle bg-prakovi-surface p-6 shadow-card">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
