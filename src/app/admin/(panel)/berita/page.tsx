import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Pencil, Star } from "lucide-react";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { PostCategoryFormButton } from "@/components/admin/content/PostCategoryForm";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { wibDateTimeFormat } from "@/lib/datetime";
import { requireUser } from "@/server/auth/session";
import { deletePostAction, deletePostCategoryAction } from "@/server/posts/actions";
import { listPostCategoriesForAdmin, listPostsForAdmin } from "@/server/posts/queries";

export const metadata: Metadata = { title: "Berita & Kegiatan" };

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).optional().catch(undefined),
  category: z.string().cuid().optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const ACCENT_TONE: Record<string, BadgeTone> = { MAGENTA: "magenta", CYAN: "cyan", GOLD: "gold" };
const inputCls = "h-9 rounded-btn border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy";

export default async function PostsPage({ searchParams }: PageProps<"/admin/berita">) {
  await requireUser();
  const { q, status, category, page } = paramsSchema.parse(await searchParams);
  const [{ items, total, pageCount }, categories] = await Promise.all([
    listPostsForAdmin({ q: q || undefined, status, categoryId: category, page }),
    listPostCategoriesForAdmin(),
  ]);
  const now = new Date();

  const pageHref = (p: number) =>
    `/admin/berita?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(category ? { category } : {}), page: String(p) })}`;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Berita & Kegiatan"
        description="Artikel, kabar kegiatan, dan wawasan. Berita bertanda bintang tampil sebagai berita utama di beranda."
        actions={<ButtonLink href="/admin/berita/baru">Tulis berita</ButtonLink>}
      />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-card">
            Berita <span className="text-base font-medium text-text-muted">({total})</span>
          </h2>
          <form role="search" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label htmlFor="q" className="sr-only">Cari judul</label>
            <input id="q" name="q" defaultValue={q} placeholder="Cari judul" className={`${inputCls} min-w-0 basis-full sm:w-52 sm:basis-auto`} />
            <label htmlFor="status" className="sr-only">Status</label>
            <select id="status" name="status" defaultValue={status ?? ""} className={inputCls}>
              <option value="">Semua status</option>
              <option value="PUBLISHED">Terbit</option>
              <option value="SCHEDULED">Terjadwal</option>
              <option value="DRAFT">Draf</option>
            </select>
            <label htmlFor="category" className="sr-only">Kategori</label>
            <select id="category" name="category" defaultValue={category ?? ""} className={inputCls}>
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button type="submit" className={buttonClasses("secondary", "sm")}>Terapkan</button>
          </form>
        </div>

        {items.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
            {q || status || category ? "Tidak ada berita yang cocok." : "Belum ada berita."}
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border-subtle bg-prakovi-surface shadow-card">
            {items.map((p) => {
              const scheduled = p.status === "PUBLISHED" && p.publishedAt && p.publishedAt > now;
              const stateBadge = scheduled ? (
                <Badge tone="gold" variant="soft">Terjadwal · {wibDateTimeFormat.format(p.publishedAt!)}</Badge>
              ) : p.status === "PUBLISHED" ? (
                <Badge tone="cyan" variant="soft">Terbit</Badge>
              ) : (
                <Badge tone="neutral" variant="soft">Draf</Badge>
              );
              return (
                <li key={p.id} className="p-3 sm:p-4">
                  <ListRow
                    withImage
                    imageUrl={p.coverUrl}
                    title={p.title}
                    subtitle={`Diperbarui ${wibDateTimeFormat.format(p.updatedAt)}${p.author ? ` · ${p.author.name}` : ""}`}
                    badges={
                      <>
                        {p.isFeatured && (
                          <Badge tone="navy" variant="soft">
                            <Star aria-hidden className="size-3" /> Utama
                          </Badge>
                        )}
                        {p.category && <Badge tone={ACCENT_TONE[p.category.accent] ?? "neutral"}>{p.category.name}</Badge>}
                        {stateBadge}
                      </>
                    }
                    actions={
                      <>
                        <Link href={`/admin/berita/${p.id}`} aria-label={`Edit ${p.title}`} className={buttonClasses("ghost", "sm")}>
                          <Pencil aria-hidden className="size-4" /> <span className="hidden sm:inline">Edit</span>
                        </Link>
                        <DeleteButton action={deletePostAction.bind(null, p.id)} itemLabel={p.title} />
                      </>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}

        {pageCount > 1 && (
          <nav aria-label="Halaman" className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Halaman {page} dari {pageCount}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={pageHref(page - 1)} className={buttonClasses("secondary", "sm")}>Sebelumnya</Link>}
              {page < pageCount && <Link href={pageHref(page + 1)} className={buttonClasses("secondary", "sm")}>Berikutnya</Link>}
            </div>
          </nav>
        )}
      </section>

      <Card as="section" className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-card">Kategori</h2>
            <p className="text-sm text-text-muted">Menghapus kategori tidak menghapus beritanya.</p>
          </div>
          <PostCategoryFormButton />
        </div>
        {categories.length === 0 ? (
          <p className="text-sm text-text-muted">Belum ada kategori.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center gap-1 rounded-btn border border-border-subtle py-1 pr-1 pl-3">
                <Badge tone={ACCENT_TONE[c.accent] ?? "neutral"}>{c.name}</Badge>
                <span className="text-xs text-text-muted">{c._count.posts} berita</span>
                <PostCategoryFormButton id={c.id} initial={{ name: c.name, accent: c.accent }} />
                <DeleteButton
                  action={deletePostCategoryAction.bind(null, c.id)}
                  itemLabel={c.name}
                  description={`${c._count.posts} berita dalam kategori ini akan menjadi tanpa kategori.`}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
