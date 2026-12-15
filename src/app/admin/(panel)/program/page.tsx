import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { ProgramFormButton } from "@/components/admin/content/ListForms";
import { requireUser } from "@/server/auth/session";
import { deleteProgramAction, reorderProgramAction } from "@/server/programs/actions";
import { listProgramForAdmin } from "@/server/programs/queries";

export const metadata: Metadata = { title: "Program & Sertifikasi" };

export default async function ProgramsPage() {
  await requireUser();
  const programs = await listProgramForAdmin();

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Program & Sertifikasi"
        description="Program unggulan di beranda (3 teratas yang tayang). Atur urutan dengan tombol panah."
        actions={<ProgramFormButton />}
      />
      <ReorderableList
        reorderAction={reorderProgramAction}
        emptyText="Belum ada program."
        items={programs.map((p) => ({
          id: p.id,
          label: p.title,
          content: (
            <ListRow
              withImage
              imageUrl={p.imageUrl}
              title={p.title}
              subtitle={p.summary}
              accent={p.accent}
              status={p.status}
              actions={
                <>
                  <ProgramFormButton
                    id={p.id}
                    initial={{
                      title: p.title,
                      summary: p.summary ?? "",
                      description: p.description ?? "",
                      imageUrl: p.imageUrl ?? "",
                      imageAlt: p.imageAlt ?? "",
                      accent: p.accent,
                      status: p.status,
                    }}
                  />
                  <DeleteButton action={deleteProgramAction.bind(null, p.id)} itemLabel={p.title} />
                </>
              }
            />
          ),
        }))}
      />
    </div>
  );
}
