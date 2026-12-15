import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { DeleteButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { MemberProfileFormButton } from "@/components/admin/content/MemberProfileForm";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/server/auth/session";
import { deleteMemberProfileAction } from "@/server/directory/actions";
import { listMemberFieldsForAdmin, listMemberProfilesForAdmin } from "@/server/directory/queries";

export const metadata: Metadata = { title: "Direktori Anggota" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  consent: z.enum(["yes", "no"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const inputCls = "h-9 rounded-btn border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy";

const STATUS_LABEL = { NEW: "Baru", IN_REVIEW: "Diproses", ACCEPTED: "Diterima", REJECTED: "Ditolak" } as const;

export default async function DirectoryAdminPage({ searchParams }: PageProps<"/admin/direktori">) {
  await requireUser();
  const { q, consent, page } = paramsSchema.parse(await searchParams);
  const [{ items, total, pageCount }, fields] = await Promise.all([
    listMemberProfilesForAdmin({ q: q || undefined, consent, page }),
    listMemberFieldsForAdmin(),
  ]);
  const pageHref = (p: number) =>
    `/admin/direktori?${new URLSearchParams({ ...(q ? { q } : {}), ...(consent ? { consent } : {}), page: String(p) })}`;

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Direktori anggota"
        description="Profil publik anggota. Hanya profil dengan persetujuan tampil yang muncul di /direktori; kontak butuh persetujuan terpisah."
        actions={<MemberProfileFormButton fields={fields} />}
      />

      <form className="flex flex-wrap items-center gap-2" role="search">
        <label className="sr-only" htmlFor="dir-q">
          Cari profil
        </label>
        <input id="dir-q" name="q" defaultValue={q} placeholder="Cari nama, bidang, kota" className={`${inputCls} w-full sm:w-64`} />
        <label className="sr-only" htmlFor="dir-consent">
          Persetujuan
        </label>
        <select id="dir-consent" name="consent" defaultValue={consent ?? ""} className={inputCls}>
          <option value="">Semua persetujuan</option>
          <option value="yes">Tampil di direktori</option>
          <option value="no">Tidak tampil</option>
        </select>
        <button type="submit" className={buttonClasses("secondary", "sm")}>
          Terapkan
        </button>
        <span className="text-sm text-text-muted">{total} profil</span>
      </form>

      {items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
          {q || consent ? "Tidak ada profil yang cocok." : "Belum ada profil anggota."}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((m) => {
            const blockedByApplication = !!m.application && m.application.status !== "ACCEPTED";
            const isPublic = m.publicConsent && !blockedByApplication;
            return (
              <Card as="li" key={m.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-prakovi-navy">{m.displayName}</p>
                  <p className="truncate text-sm text-text-muted">{[m.field, m.city].filter(Boolean).join(" · ") || "Bidang & kota belum diisi"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone={isPublic ? "cyan" : "neutral"} variant="soft">
                      {isPublic ? "Tampil di direktori" : "Tidak tampil"}
                    </Badge>
                    {m.publicConsent && m.showContactConsent && (
                      <Badge tone="gold" variant="soft">
                        Kontak ditampilkan
                      </Badge>
                    )}
                    {m.application && (
                      <Badge tone={blockedByApplication ? "magenta" : "navy"} variant="soft">
                        Pendaftaran: {STATUS_LABEL[m.application.status]}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <MemberProfileFormButton
                    id={m.id}
                    fields={fields}
                    initial={{
                      displayName: m.displayName,
                      field: m.field ?? "",
                      city: m.city ?? "",
                      portfolioUrl: m.portfolioUrl ?? "",
                      publicConsent: m.publicConsent,
                      showContactConsent: m.showContactConsent,
                      contactEmail: m.contactEmail ?? "",
                      contactPhone: m.contactPhone ?? "",
                    }}
                  />
                  <DeleteButton action={deleteMemberProfileAction.bind(null, m.id)} itemLabel={m.displayName} />
                </div>
              </Card>
            );
          })}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Paginasi" className="flex items-center justify-between gap-4 text-sm">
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
    </div>
  );
}
