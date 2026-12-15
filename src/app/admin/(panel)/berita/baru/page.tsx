import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { PostForm } from "@/components/admin/content/PostForm";
import { requireUser } from "@/server/auth/session";
import { listPostCategoriesForAdmin } from "@/server/posts/queries";

export const metadata: Metadata = { title: "Tulis Berita" };

export default async function NewPostPage() {
  await requireUser();
  const categories = await listPostCategoriesForAdmin();
  return (
    <div className="space-y-6">
      <Link href="/admin/berita" className="inline-flex items-center gap-1 text-sm font-medium text-prakovi-navy hover:underline">
        <ArrowLeft aria-hidden className="size-4" /> Semua berita
      </Link>
      <PageHeader title="Tulis berita" />
      <PostForm
        id={null}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{ title: "", slug: "", excerpt: "", content: "", coverUrl: "", coverAlt: "", categoryId: "", status: "DRAFT", publishedAt: "", isFeatured: false }}
      />
    </div>
  );
}
