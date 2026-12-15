import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/ActionButton";
import { ListRow } from "@/components/admin/ListRow";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReorderableList } from "@/components/admin/ReorderableList";
import { FaqFormButton } from "@/components/admin/content/ListForms";
import { requireUser } from "@/server/auth/session";
import { deleteFaqAction, reorderFaqAction } from "@/server/faqs/actions";
import { listFaqForAdmin } from "@/server/faqs/queries";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  await requireUser();
  const faqs = await listFaqForAdmin();

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="FAQ" description="Pertanyaan yang sering diajukan, tampil sebagai akordeon di beranda." actions={<FaqFormButton />} />
      <ReorderableList
        reorderAction={reorderFaqAction}
        emptyText="Belum ada FAQ."
        items={faqs.map((f) => ({
          id: f.id,
          label: f.question,
          content: (
            <ListRow
              title={f.question}
              subtitle={f.answer}
              status={f.status}
              actions={
                <>
                  <FaqFormButton id={f.id} initial={{ question: f.question, answer: f.answer, status: f.status }} />
                  <DeleteButton action={deleteFaqAction.bind(null, f.id)} itemLabel={f.question} />
                </>
              }
            />
          ),
        }))}
      />
    </div>
  );
}
