import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { AboutForm } from "@/components/admin/content/AboutForm";
import { PillarFormButton } from "@/components/admin/content/ListForms";
import { Card } from "@/components/ui/Card";
import { toPillarIcon } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { getAboutForAdmin } from "@/server/about/queries";
import { deletePillarAction, reorderPillarAction } from "@/server/pillars/actions";
import { listPillarForAdmin } from "@/server/pillars/queries";

export const metadata: Metadata = { title: "Tentang" };

export default async function AboutPage() {
  await requireUser();
  const [about, pillars] = await Promise.all([getAboutForAdmin(), listPillarForAdmin()]);

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader title="Tentang PRAKOVI" description="Sejarah, visi, misi, dan pilar utama organisasi." />
      <Card as="section" className="p-5 md:p-6">
        <AboutForm initial={{ history: about?.history ?? "", vision: about?.vision ?? "", mission: about?.mission ?? "" }} />
      </Card>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-card">Pilar utama</h2>
          <PillarFormButton />
        </div>
        <ReorderableList
          reorderAction={reorderPillarAction}
          emptyText="Belum ada pilar."
          items={pillars.map((p) => ({
            id: p.id,
            label: p.title,
            content: (
              <ListRow
                title={p.title}
                subtitle={p.description}
                accent={p.accent}
                actions={
                  <>
                    <PillarFormButton
                      id={p.id}
                      initial={{ title: p.title, description: p.description ?? "", icon: toPillarIcon(p.icon), accent: p.accent }}
                    />
                    <DeleteButton action={deletePillarAction.bind(null, p.id)} itemLabel={p.title} />
                  </>
                }
              />
            ),
          }))}
        />
      </section>
    </div>
  );
}
