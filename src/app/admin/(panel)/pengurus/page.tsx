import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { BoardMemberFormButton } from "@/components/admin/content/ListForms";
import { BOARD_GROUP_LABELS, BOARD_GROUPS } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { deleteBoardMemberAction, reorderBoardMemberAction } from "@/server/board/actions";
import { listBoardMemberForAdmin } from "@/server/board/queries";

export const metadata: Metadata = { title: "Pengurus & Dewan Pakar" };

export default async function BoardPage() {
  await requireUser();
  const members = await listBoardMemberForAdmin();

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        title="Pengurus & Dewan Pakar"
        description="Foto tampil grayscale dan berwarna saat disorot. Pastikan ada izin pemakaian foto."
        actions={<BoardMemberFormButton />}
      />
      {BOARD_GROUPS.map((group) => {
        const items = members.filter((m) => m.group === group);
        return (
          <section key={group} className="space-y-3">
            <h2 className="text-card">
              {BOARD_GROUP_LABELS[group]} <span className="text-base font-medium text-text-muted">({items.length})</span>
            </h2>
            <ReorderableList
              reorderAction={reorderBoardMemberAction}
              emptyText={`Belum ada data ${BOARD_GROUP_LABELS[group].toLowerCase()}.`}
              items={items.map((m) => ({
                id: m.id,
                label: m.name,
                content: (
                  <ListRow
                    withImage
                    imageUrl={m.photoUrl}
                    title={m.name}
                    subtitle={m.position}
                    accent={m.accent}
                    status={m.status}
                    actions={
                      <>
                        <BoardMemberFormButton
                          id={m.id}
                          initial={{
                            name: m.name,
                            position: m.position,
                            group: m.group as (typeof BOARD_GROUPS)[number],
                            photoUrl: m.photoUrl ?? "",
                            photoAlt: m.photoAlt ?? "",
                            accent: m.accent,
                            status: m.status,
                          }}
                        />
                        <DeleteButton action={deleteBoardMemberAction.bind(null, m.id)} itemLabel={m.name} />
                      </>
                    }
                  />
                ),
              }))}
            />
          </section>
        );
      })}
    </div>
  );
}
