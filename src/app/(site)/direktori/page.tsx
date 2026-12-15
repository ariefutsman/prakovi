import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { ArrowUpRight, Mail, MapPin, Phone, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/Button";
import { SitePageHeader } from "@/components/site/PageHeader";
import { Pagination } from "@/components/site/Pagination";
import { listPublicDirectory, listPublicDirectoryFields } from "@/server/directory/queries";

export const metadata: Metadata = {
  title: "Direktori Anggota",
  description: "Direktori praktisi komunikasi visual anggota PRAKOVI yang bersedia profilnya ditampilkan.",
  alternates: { canonical: "/direktori" },
};

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  bidang: z.string().trim().max(120).optional().catch(undefined),
  halaman: z.coerce.number().int().min(1).max(10_000).catch(1),
});
type Params = z.infer<typeof paramsSchema>;

export default function DirectoryPage({ searchParams }: PageProps<"/direktori">) {
  return (
    <>
      <SitePageHeader
        eyebrow="Direktori Anggota"
        title="Temukan praktisi visual"
        intro="Direktori ini hanya memuat anggota yang memberi persetujuan agar profilnya ditampilkan."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Suspense fallback={<DirectorySkeleton />}>
          {searchParams.then((sp) => (
            <DirectoryResults {...paramsSchema.parse(sp)} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

const inputCls =
  "h-11 w-full rounded-btn border border-border-subtle bg-white px-3 text-base text-prakovi-navy placeholder:text-text-muted focus:border-prakovi-navy";

async function DirectoryResults({ q, bidang, halaman }: Params) {
  const [fields, { items, total, page, pageCount }] = await Promise.all([
    listPublicDirectoryFields(),
    listPublicDirectory({ q: q || undefined, field: bidang || undefined, page: halaman }),
  ]);
  const href = (p: number) => {
    const qs = new URLSearchParams({ ...(q ? { q } : {}), ...(bidang ? { bidang } : {}), ...(p > 1 ? { halaman: String(p) } : {}) }).toString();
    return qs ? `/direktori?${qs}` : "/direktori";
  };
  const filtered = !!(q || bidang);

  return (
    <>
      <form role="search" aria-label="Cari anggota" className="mb-10 grid gap-3 sm:grid-cols-[1fr_16rem_auto]">
        <div className="relative">
          <label htmlFor="dir-q" className="sr-only">
            Cari nama, bidang, atau kota
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
          <input id="dir-q" name="q" type="search" defaultValue={q} placeholder="Cari nama, bidang, atau kota" className={`${inputCls} pl-9`} />
        </div>
        {fields.length > 0 && (
          <div>
            <label htmlFor="dir-bidang" className="sr-only">
              Bidang
            </label>
            <select id="dir-bidang" name="bidang" defaultValue={bidang ?? ""} className={inputCls}>
              <option value="">Semua bidang</option>
              {fields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className={buttonClasses("primary", "md", "h-11")}>
          Cari
        </button>
      </form>

      <p className="mb-6 text-sm text-text-muted" aria-live="polite">
        {total} anggota{filtered ? " cocok dengan pencarian" : ""}.
        {filtered && (
          <>
            {" "}
            <Link href="/direktori" className="font-semibold text-prakovi-magenta-text underline">
              Hapus filter
            </Link>
          </>
        )}
      </p>

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-subtle bg-white p-10 text-center">
          <p className="font-heading text-lg font-bold text-prakovi-navy">
            {filtered ? "Tidak ada anggota yang cocok." : "Belum ada profil anggota yang ditampilkan."}
          </p>
        </div>
      ) : (
        <>
          <h2 className="sr-only">Daftar anggota</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <Card key={m.id} as="li" accent="cyan" className="flex flex-col p-6">
                <h3 className="font-heading text-lg font-bold text-prakovi-navy">{m.displayName}</h3>
                {m.field && <p className="mt-1 text-sm font-semibold text-prakovi-cyan-text">{m.field}</p>}
                <ul className="mt-4 space-y-2 text-sm text-text-body">
                  {m.city && (
                    <li className="flex items-center gap-2">
                      <MapPin aria-hidden className="size-4 shrink-0 text-text-muted" />
                      {m.city}
                    </li>
                  )}
                  {m.contactEmail && (
                    <li className="flex items-center gap-2">
                      <Mail aria-hidden className="size-4 shrink-0 text-text-muted" />
                      <a href={`mailto:${m.contactEmail}`} className="break-all hover:text-prakovi-magenta-text hover:underline">
                        {m.contactEmail}
                      </a>
                    </li>
                  )}
                  {m.contactPhone && (
                    <li className="flex items-center gap-2">
                      <Phone aria-hidden className="size-4 shrink-0 text-text-muted" />
                      {m.contactPhone}
                    </li>
                  )}
                </ul>
                {m.portfolioUrl && (
                  <a
                    href={m.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-5 inline-flex items-center gap-1 self-start text-sm font-semibold text-prakovi-navy hover:text-prakovi-magenta-text"
                  >
                    Lihat portofolio
                    <ArrowUpRight aria-hidden className="size-4" />
                    <span className="sr-only"> {m.displayName} (membuka tab baru)</span>
                  </a>
                )}
              </Card>
            ))}
          </ul>
          <Pagination page={page} pageCount={pageCount} href={href} />
        </>
      )}
    </>
  );
}

function DirectorySkeleton() {
  return (
    <div aria-hidden className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-44 animate-pulse rounded-card border border-border-subtle bg-white motion-reduce:animate-none" />
      ))}
    </div>
  );
}
