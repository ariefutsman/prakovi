import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { MediaCard } from "@/components/admin/MediaCard";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { buttonClasses } from "@/components/ui/Button";
import { maxUploadBytes } from "@/lib/upload/process";
import { requireUser } from "@/server/auth/session";
import { listMedia } from "@/server/media/queries";

export const metadata: Metadata = { title: "Media Library" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  type: z.enum(["image", "svg", "pdf"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const TYPE_OPTIONS = [
  { value: "", label: "Semua tipe" },
  { value: "image", label: "Gambar" },
  { value: "svg", label: "SVG" },
  { value: "pdf", label: "PDF" },
];

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  await requireUser();
  const { q, type, page } = paramsSchema.parse(await searchParams);
  const { items, total, pageCount } = await listMedia({ q: q || undefined, type, page });

  const pageHref = (p: number) =>
    `/admin/media?${new URLSearchParams({ ...(q ? { q } : {}), ...(type ? { type } : {}), page: String(p) })}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-section">Media Library</h1>
        <p className="mt-1 text-text-muted">Semua file yang diunggah. File yang masih dipakai konten tidak dapat dihapus.</p>
      </div>

      <section aria-labelledby="upload-heading" className="rounded-card border border-border-subtle bg-prakovi-surface p-5 shadow-card">
        <h2 id="upload-heading" className="mb-4 text-card">
          Unggah file
        </h2>
        <MediaUploader maxBytes={maxUploadBytes()} />
      </section>

      <section aria-labelledby="library-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="library-heading" className="text-card">
            File <span className="text-base font-medium text-text-muted">({total})</span>
          </h2>
          <form role="search" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">
              Cari nama file atau teks alternatif
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Cari nama file atau alt"
              className="h-9 min-w-0 basis-full rounded-btn sm:w-56 sm:basis-auto border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy"
            />
            <label htmlFor="type" className="sr-only">
              Tipe file
            </label>
            <select
              id="type"
              name="type"
              defaultValue={type ?? ""}
              className="h-9 rounded-btn border border-border-subtle bg-prakovi-surface px-2 text-sm text-prakovi-navy"
            >
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button type="submit" className={buttonClasses("secondary", "sm")}>
              Terapkan
            </button>
          </form>
        </div>

        {items.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
            {q || type ? "Tidak ada file yang cocok." : "Belum ada file. Unggah file pertama di atas."}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {items.map((m) => (
              <MediaCard
                key={m.id}
                id={m.id}
                url={m.url}
                originalName={m.originalName}
                mimeType={m.mimeType}
                sizeBytes={m.sizeBytes}
                width={m.width}
                height={m.height}
                alt={m.alt}
                uploadedAt={dateFmt.format(m.createdAt)}
                uploadedBy={m.uploadedBy?.name ?? null}
              />
            ))}
          </ul>
        )}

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
