import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { z } from "zod";
import { AlertTriangle } from "lucide-react";
import { DeleteButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { ArtworkBulkUpload, ArtworkFormButton } from "@/components/admin/content/ArtworkForms";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { maxUploadBytes } from "@/lib/upload/process";
import { deleteArtworkAction } from "@/server/artworks/actions";
import { listArtworksForAdmin } from "@/server/artworks/queries";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Galeri Karya" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  category: z.string().trim().max(60).optional().catch(undefined),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const inputCls = "h-9 rounded-btn border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy";

export default async function ArtworksPage({ searchParams }: PageProps<"/admin/karya">) {
  await requireUser();
  const { q, category, status, page } = paramsSchema.parse(await searchParams);
  const { items, total, categories, pageCount } = await listArtworksForAdmin({
    q: q || undefined,
    category: category || undefined,
    status,
    page,
  });

  const pageHref = (p: number) =>
    `/admin/karya?${new URLSearchParams({
      ...(q ? { q } : {}),
      ...(category ? { category } : {}),
      ...(status ? { status } : {}),
      page: String(p),
    })}`;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Galeri karya"
        description="Karya anggota yang tampil di galeri situs. Gunakan hanya karya yang sudah mendapat izin perupanya."
        actions={<ArtworkFormButton categories={categories} />}
      />

      <Card as="section" className="p-5">
        <details>
          <summary className="cursor-pointer font-heading text-card text-prakovi-navy">Unggah massal</summary>
          <p className="mt-2 mb-4 text-sm text-text-muted">
            Setiap gambar menjadi karya berstatus draf dengan judul dari nama file. Lengkapi datanya sebelum ditayangkan.
          </p>
          <ArtworkBulkUpload maxBytes={maxUploadBytes()} />
        </details>
      </Card>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-card">
            Karya <span className="text-base font-medium text-text-muted">({total})</span>
          </h2>
          <form role="search" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">
              Cari judul atau perupa
            </label>
            <input id="q" name="q" defaultValue={q} placeholder="Cari judul atau perupa" className={`${inputCls} min-w-0 basis-full sm:w-52 sm:basis-auto`} />
            <label htmlFor="category" className="sr-only">
              Kategori
            </label>
            <select id="category" name="category" defaultValue={category ?? ""} className={inputCls}>
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <label htmlFor="status" className="sr-only">
              Status
            </label>
            <select id="status" name="status" defaultValue={status ?? ""} className={inputCls}>
              <option value="">Semua status</option>
              <option value="PUBLISHED">Tayang</option>
              <option value="DRAFT">Draf</option>
            </select>
            <button type="submit" className={buttonClasses("secondary", "sm")}>
              Terapkan
            </button>
          </form>
        </div>

        {items.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
            {q || category || status ? "Tidak ada karya yang cocok." : "Belum ada karya. Mulai dengan unggah massal."}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {items.map((a) => {
              const missing = [!a.artist && "perupa", !a.category && "kategori", !a.imageAlt && "alt text"].filter(Boolean);
              return (
                <Card as="li" key={a.id} className="flex flex-col">
                  <div className="relative aspect-[4/3] bg-prakovi-canvas">
                    <Image
                      src={a.imageUrl}
                      alt={a.imageAlt}
                      fill
                      sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
                      className="object-cover"
                      unoptimized={a.imageUrl.endsWith(".svg")}
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-prakovi-navy" title={a.title}>
                        {a.title}
                      </p>
                      <p className="truncate text-sm text-text-muted">
                        {[a.artist, a.category, a.year].filter(Boolean).join(" · ") || "Data belum lengkap"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={a.status === "PUBLISHED" ? "cyan" : "neutral"} variant="soft">
                        {a.status === "PUBLISHED" ? "Tayang" : "Draf"}
                      </Badge>
                      {missing.length > 0 && (
                        <Badge tone="gold" variant="soft">
                          <AlertTriangle aria-hidden className="size-3" /> Kurang: {missing.join(", ")}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-auto flex justify-end gap-1">
                      <ArtworkFormButton
                        id={a.id}
                        categories={categories}
                        initial={{
                          title: a.title,
                          artist: a.artist,
                          category: a.category,
                          year: a.year === null ? "" : a.year,
                          imageUrl: a.imageUrl,
                          imageAlt: a.imageAlt,
                          status: a.status,
                        }}
                      />
                      <DeleteButton
                        action={deleteArtworkAction.bind(null, a.id)}
                        itemLabel={a.title}
                        description="Karya dihapus dari galeri. File gambarnya tetap tersimpan di Media Library."
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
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
