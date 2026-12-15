import Link from "next/link";
import type { Metadata } from "next";
import { Inbox, UserCheck } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { getDashboardSummary } from "@/server/dashboard/queries";

export const metadata: Metadata = { title: "Dashboard" };

const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function DashboardPage() {
  const user = await requireUser();
  const { newApplications, unreadMessages, latestPosts } = await getDashboardSummary();

  const cards = [
    { label: "Pendaftar baru", value: newApplications, icon: UserCheck, accent: "border-t-prakovi-cyan", href: "/admin/pendaftaran?status=NEW" },
    { label: "Pesan belum dibaca", value: unreadMessages, icon: Inbox, accent: "border-t-prakovi-magenta", href: "/admin/pesan?box=unread" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-section">Halo, {user.name}</h1>
        <p className="mt-1 text-text-muted">Ringkasan aktivitas situs PRAKOVI.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, accent, href }) => (
          <li key={label} className={`relative rounded-card border border-t-4 border-border-subtle bg-prakovi-surface p-5 shadow-card ${accent}`}>
            <div className="flex items-center justify-between">
              <Link href={href} className="text-sm font-medium text-text-muted after:absolute after:inset-0 hover:text-prakovi-navy hover:underline">
                {label}
              </Link>
              <Icon aria-hidden className="size-5 text-prakovi-navy" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold text-prakovi-navy">{value}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="latest-heading" className="rounded-card border border-border-subtle bg-prakovi-surface p-5 shadow-card">
        <h2 id="latest-heading" className="text-card">
          Konten terbaru
        </h2>
        {latestPosts.length === 0 ? (
          <p className="mt-3 text-sm text-text-muted">Belum ada berita. Tulis berita pertama di menu Berita &amp; Kegiatan.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border-subtle">
            {latestPosts.map((post) => (
              <li key={post.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="font-medium text-prakovi-navy">{post.title}</span>
                <span className="shrink-0 text-text-muted">
                  {post.status === "PUBLISHED" ? "Terbit" : "Draf"} · {dateFmt.format(post.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
