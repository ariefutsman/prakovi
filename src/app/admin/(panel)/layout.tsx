import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminProviders } from "@/components/admin/AdminProviders";
import { Button } from "@/components/ui/Button";
import { logoutAction } from "@/server/auth/actions";
import { requireUser } from "@/server/auth/session";
import { getInboxCounts } from "@/server/messages/queries";

const ROLE_LABEL = { SUPER_ADMIN: "Super Admin", EDITOR: "Editor" } as const;

// Sesi dibaca di dalam Suspense (wajib saat cacheComponents aktif).
async function AdminShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser({ allowMustChangePassword: true });
  const counts = user.mustChangePassword ? null : await getInboxCounts();

  return (
    <AdminProviders>
      <div className="flex min-h-dvh flex-col lg:flex-row">
        <aside aria-label="Menu admin" className="bg-prakovi-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-4 lg:block lg:px-5 lg:py-6">
            <Link href="/admin" className="inline-block rounded-btn focus-visible:outline-prakovi-gold">
              <Image
                src="/brand/logo-prakovi-horizontal-on-dark.svg"
                alt="PRAKOVI — Admin"
                width={661}
                height={234}
                className="h-auto w-36 lg:w-44"
              />
            </Link>
          </div>
          {!user.mustChangePassword && (
            <div className="px-3 pb-3 lg:flex-1 lg:overflow-y-auto lg:pb-6">
              <AdminNav
                role={user.role}
                badges={{
                  "/admin/pendaftaran": { count: counts?.newApplications ?? 0, label: "pendaftar baru" },
                  "/admin/pesan": { count: counts?.unreadMessages ?? 0, label: "pesan belum dibaca" },
                }}
              />
            </div>
          )}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex flex-wrap items-center justify-end gap-3 border-b border-border-subtle bg-prakovi-surface px-4 py-3 md:px-8">
            <div className="mr-auto text-sm md:mr-0 md:text-right">
              <p className="font-semibold text-prakovi-navy">{user.name}</p>
              <p className="text-text-muted">{ROLE_LABEL[user.role]}</p>
            </div>
            {!user.mustChangePassword && (
              <Link href="/admin/ganti-password" className="text-sm font-medium text-prakovi-navy underline-offset-4 hover:underline">
                Ganti kata sandi
              </Link>
            )}
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut aria-hidden className="size-4" />
                Keluar
              </Button>
            </form>
          </header>
          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </AdminProviders>
  );
}

function ShellFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-sm text-text-muted" role="status">
      Memuat…
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
