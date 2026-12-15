import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { PageHeader } from "@/components/admin/PageHeader";
import { MessageItem } from "@/components/admin/content/MessageItem";
import { buttonClasses } from "@/components/ui/Button";
import { wibDateTimeFormat } from "@/lib/datetime";
import { cn } from "@/lib/cn";
import { requireUser } from "@/server/auth/session";
import { listMessagesForAdmin, type MessageBox } from "@/server/messages/queries";

export const metadata: Metadata = { title: "Pesan Kontak" };

const paramsSchema = z.object({
  box: z.enum(["inbox", "unread", "archived"]).catch("inbox"),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

const BOXES: { key: MessageBox; label: string }[] = [
  { key: "inbox", label: "Kotak masuk" },
  { key: "unread", label: "Belum dibaca" },
  { key: "archived", label: "Arsip" },
];

export default async function MessagesPage({ searchParams }: PageProps<"/admin/pesan">) {
  const user = await requireUser();
  const { box, q, page } = paramsSchema.parse(await searchParams);
  const { items, total, pageCount } = await listMessagesForAdmin({ box, q: q || undefined, page });
  const href = (extra: Record<string, string>) => `/admin/pesan?${new URLSearchParams({ box, ...(q ? { q } : {}), ...extra })}`;
  const tab = "rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap";

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="Pesan kontak" description="Pesan dari formulir kontak situs. Balas melalui email; arsipkan pesan yang sudah selesai." />

      <nav aria-label="Folder pesan" className="flex gap-2 overflow-x-auto pb-1">
        {BOXES.map((b) => (
          <Link
            key={b.key}
            href={`/admin/pesan?box=${b.key}`}
            aria-current={box === b.key ? "page" : undefined}
            className={cn(tab, box === b.key ? "bg-prakovi-navy text-white" : "bg-white text-prakovi-navy ring-1 ring-border-subtle")}
          >
            {b.label}
          </Link>
        ))}
      </nav>

      <form className="flex flex-wrap items-center gap-2" role="search">
        <input type="hidden" name="box" value={box} />
        <label htmlFor="msg-q" className="sr-only">
          Cari pesan
        </label>
        <input
          id="msg-q"
          name="q"
          defaultValue={q}
          placeholder="Cari nama, email, subjek, isi"
          className="h-9 w-full rounded-btn border border-border-subtle bg-prakovi-surface px-3 text-sm text-prakovi-navy sm:w-72"
        />
        <button type="submit" className={buttonClasses("secondary", "sm")}>
          Cari
        </button>
        <span className="text-sm text-text-muted">{total} pesan</span>
      </form>

      {items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border-subtle p-8 text-center text-sm text-text-muted">
          {q ? "Tidak ada pesan yang cocok." : box === "archived" ? "Arsip kosong." : "Tidak ada pesan."}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <MessageItem
              key={m.id}
              canDelete={user.role === "SUPER_ADMIN"}
              msg={{
                id: m.id,
                name: m.name,
                email: m.email,
                subject: m.subject,
                message: m.message,
                status: m.status,
                createdAtLabel: wibDateTimeFormat.format(m.createdAt),
                createdAtIso: m.createdAt.toISOString(),
              }}
            />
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
              <Link href={href({ page: String(page - 1) })} className={buttonClasses("secondary", "sm")}>
                Sebelumnya
              </Link>
            )}
            {page < pageCount && (
              <Link href={href({ page: String(page + 1) })} className={buttonClasses("secondary", "sm")}>
                Berikutnya
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
