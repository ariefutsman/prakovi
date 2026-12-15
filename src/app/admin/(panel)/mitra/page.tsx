import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { PartnerFormButton } from "@/components/admin/content/ListForms";
import { requireUser } from "@/server/auth/session";
import { deletePartnerAction, reorderPartnerAction } from "@/server/partners/actions";
import { listPartnerForAdmin } from "@/server/partners/queries";

export const metadata: Metadata = { title: "Mitra" };

export default async function PartnersPage() {
  await requireUser();
  const partners = await listPartnerForAdmin();

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Mitra"
        description="Logo mitra industri & kampus. Simpan MoU/izin pemakaian logo sebagai dasar klaim."
        actions={<PartnerFormButton />}
      />
      <ReorderableList
        reorderAction={reorderPartnerAction}
        emptyText="Belum ada mitra."
        items={partners.map((p) => ({
          id: p.id,
          label: p.name,
          content: (
            <ListRow
              withImage
              imageUrl={p.logoUrl}
              title={p.name}
              subtitle={p.websiteUrl}
              status={p.status}
              actions={
                <>
                  <PartnerFormButton
                    id={p.id}
                    initial={{ name: p.name, logoUrl: p.logoUrl ?? "", websiteUrl: p.websiteUrl ?? "", status: p.status }}
                  />
                  <DeleteButton action={deletePartnerAction.bind(null, p.id)} itemLabel={p.name} />
                </>
              }
            />
          ),
        }))}
      />
    </div>
  );
}
