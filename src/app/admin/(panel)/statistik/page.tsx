import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { StatFormButton } from "@/components/admin/content/StatForm";
import { Badge } from "@/components/ui/Badge";
import { requireUser } from "@/server/auth/session";
import { deleteStatAction, reorderStatsAction } from "@/server/stats/actions";
import { listStatsForAdmin } from "@/server/stats/queries";

export const metadata: Metadata = { title: "Statistik" };

export default async function StatsPage() {
  await requireUser();
  const stats = await listStatsForAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Statistik (Trust Bar)"
        description="Angka kunci di bawah hero beranda. Idealnya 4 item tampil. Pastikan setiap angka memiliki dokumen pendukung."
        actions={<StatFormButton />}
      />
      <ReorderableList
        reorderAction={reorderStatsAction}
        emptyText="Belum ada statistik."
        items={stats.map((s) => ({
          id: s.id,
          label: s.label,
          content: (
            <div className="flex flex-wrap items-center gap-3">
              <p className="min-w-0 flex-1">
                <span className="font-heading text-xl font-extrabold text-prakovi-navy">{s.value}</span>{" "}
                <span className="text-text-body">{s.label}</span>
              </p>
              {!s.isVisible && <Badge tone="neutral" variant="soft">Disembunyikan</Badge>}
              <div className="flex gap-1">
                <StatFormButton id={s.id} initial={{ value: s.value, label: s.label, isVisible: s.isVisible }} />
                <ActionButton
                  variant="ghost"
                  size="sm"
                  className="text-prakovi-magenta-text"
                  aria-label={`Hapus ${s.label}`}
                  action={deleteStatAction.bind(null, s.id)}
                  confirm={{ title: `Hapus statistik "${s.label}"?`, confirmLabel: "Hapus", tone: "danger" }}
                >
                  <Trash2 aria-hidden className="size-4" />
                </ActionButton>
              </div>
            </div>
          ),
        }))}
      />
    </div>
  );
}
