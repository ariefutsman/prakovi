import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL, APPLICATION_STATUS_TONE } from "@/lib/application-status";
import { wibDateTimeFormat } from "@/lib/datetime";
import { cn } from "@/lib/cn";
import { requireUser } from "@/server/auth/session";
import { listApplicationsForAdmin } from "@/server/applications/queries";

export const metadata: Metadata = { title: "Pendaftaran Anggota" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/pendaftaran">) {
  await requireUser();
  const { q, status, page } = paramsSchema.parse(await searchParams);
  const { items, total, byStatus, pageCount } = await listApplicationsForAdmin({ q: q || undefined, status, page });
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: q || undefined, status, ...extra })) if (v) p.set(k, v);
    return p.toString();
  };
  const allCount = Object.values(byStatus).reduce((a, b) => a + (b ?? 0), 0);
  const tab = "rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap";

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Pendaftaran anggota"
        description="Data pribadi pendaftar (UU PDP): hanya untuk keperluan keanggotaan. Jangan dibagikan di luar pengurus."
        actions={
          <a href={`/api/admin/pendaftaran/export?${qs({})}`} className={buttonClasses("secondary", "md")}>
            <Download aria-hidden className="size-4" />
            Ekspor CSV
          </a>
        }
      />

      <nav aria-label="Status pendaftaran" className="flex gap-2 overflow-x-auto pb-1">
        <Link
          href={q ? `/admin/pendaftaran?${new URLSearchParams({ q })}` : "/admin/pendaftaran"}
          aria-current={!status ? "page" : undefined}
          className={cn(tab, !status ? "bg-prakovi-navy text-white" : "bg-white text-prakovi-navy ring-1 ring-border-subtle")}
        >
          Semua ({allCount})
        </Link>
        {APPLICATION_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/pendaftaran?${new URLSearchParams({ ...(q ? { q } : {}), status: s })}`}
            aria-current={status === s ? "page" : undefined}
            className={cn(tab, status === s ? "bg-prakovi-navy text-white" : "bg-white text-prakovi-navy ring-1 ring-border-subtle")}
          >
            {APPLICATION_STATUS_LABEL[s]} ({byStatus[s] ?? 0})
          </Link>
        ))}
      </nav>

      <form className="flex flex-wrap items-center gap-2" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="app-q" className="sr-only">
          Cari pendaftar
        </label>
        <input
          id="app-q"
          name="q"
          defaultValue={q}
          placeholder="Cari nama, email, kota, bidang"
          className="h-9 w-full rounded-btn border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy sm:w-72"
        />
        <button type="submit" className={buttonClasses("secondary", "sm")}>
          Cari
        </button>
        <span className="text-sm text-text-muted">{total} pendaftar</span>
      </form>

      {items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
          {q || status ? "Tidak ada pendaftar yang cocok." : "Belum ada pendaftar."}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((a) => (
            <Card as="li" key={a.id} className="relative flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <Link href={`/admin/pendaftaran/${a.id}`} className="font-medium text-prakovi-navy after:absolute after:inset-0 hover:underline">
                  {a.fullName}
                </Link>
                <p className="truncate text-sm text-text-muted">{[a.email, a.field, a.city].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-sm text-text-muted">
                <time dateTime={a.createdAt.toISOString()}>{wibDateTimeFormat.format(a.createdAt)}</time>
                <Badge tone={APPLICATION_STATUS_TONE[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>
              </div>
            </Card>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Paginasi" className="flex items-center justify-between gap-4 text-sm">
          <span className="text-text-muted">
            Halaman {page} dari {pageCount}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`/admin/pendaftaran?${qs({ page: String(page - 1) })}`} className={buttonClasses("secondary", "sm")}>
                Sebelumnya
              </Link>
            )}
            {page < pageCount && (
              <Link href={`/admin/pendaftaran?${qs({ page: String(page + 1) })}`} className={buttonClasses("secondary", "sm")}>
                Berikutnya
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
