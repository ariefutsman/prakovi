import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { UserRowActions } from "@/components/admin/UserRowActions";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { requireSuperAdmin } from "@/server/auth/session";
import { listUsers } from "@/server/users/queries";

export const metadata: Metadata = { title: "Pengguna Admin" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function UsersPage({ searchParams }: PageProps<"/admin/pengguna">) {
  const me = await requireSuperAdmin();
  const { q, page } = paramsSchema.parse(await searchParams);
  const { items, total, pageCount } = await listUsers({ q: q || undefined, page });

  const pageHref = (p: number) => `/admin/pengguna?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-section">Pengguna admin</h1>
        <p className="mt-1 text-text-muted">
          Super Admin mengelola semua modul dan pengguna; Editor mengelola konten.
        </p>
      </div>

      <section aria-labelledby="add-heading" className="rounded-card border border-border-subtle bg-prakovi-surface p-5 shadow-card">
        <h2 id="add-heading" className="mb-4 text-card">
          Tambah pengguna
        </h2>
        <CreateUserForm />
      </section>

      <section aria-labelledby="list-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="list-heading" className="text-card">
            Daftar pengguna <span className="text-base font-medium text-text-muted">({total})</span>
          </h2>
          <form role="search" className="flex w-full gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">
              Cari nama atau email
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Cari nama atau email"
              className="h-9 min-w-0 flex-1 rounded-btn sm:w-56 sm:flex-none border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy"
            />
            <button type="submit" className={buttonClasses("secondary", "sm")}>
              Cari
            </button>
          </form>
        </div>

        {/* tabIndex + label: area yang bisa digeser harus bisa dijangkau keyboard (WCAG 2.1.1). */}
        <div role="region" aria-label="Tabel pengguna admin" tabIndex={0} className="relative overflow-x-auto rounded-card border border-border-subtle bg-prakovi-surface shadow-card">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-border-subtle bg-prakovi-canvas text-prakovi-navy">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Nama</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Login terakhir</th>
                <th scope="col" className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-text-muted">
                    Tidak ada pengguna yang cocok.
                  </td>
                </tr>
              )}
              {items.map((u) => (
                <tr key={u.id} className={cn(!u.isActive && "bg-prakovi-canvas")}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-prakovi-navy">{u.name}</p>
                    <p className="text-text-muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.isActive ? "cyan" : "neutral"} variant="soft">
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {u.mustChangePassword && <p className="mt-1 text-xs text-prakovi-gold-text">Wajib ganti sandi</p>}
                  </td>
                  <td className="px-4 py-3 text-text-muted">{u.lastLoginAt ? dateFmt.format(u.lastLoginAt) : "Belum pernah"}</td>
                  <td className="px-4 py-3">
                    <UserRowActions
                      id={u.id}
                      name={u.name}
                      email={u.email}
                      role={u.role}
                      isActive={u.isActive}
                      isSelf={u.id === me.id}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pageCount > 1 && (
          <nav aria-label="Halaman" className="flex items-center justify-between text-sm">
            <span className="text-text-muted">
              Halaman {page} dari {pageCount}
            </span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={pageHref(page - 1)} className={buttonClasses("secondary", "sm")}>
                  Sebelumnya
                </Link>
              )}
              {page < pageCount && (
                <Link href={pageHref(page + 1)} className={buttonClasses("secondary", "sm")}>
                  Berikutnya
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
