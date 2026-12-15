import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { PostForm } from "@/components/admin/content/PostForm";
import { dateToWibLocal } from "@/lib/datetime";
import { idSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { getPostForAdmin, listPostCategoriesForAdmin } from "@/server/posts/queries";

export const metadata: Metadata = { title: "Edit Berita" };

export default async function EditPostPage({ params }: PageProps<"/admin/berita/[id]">) {
  await requireUser();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const [post, categories] = await Promise.all([getPostForAdmin(id), listPostCategoriesForAdmin()]);
  if (!post) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/berita" className="inline-flex items-center gap-1 text-sm font-medium text-prakovi-navy hover:underline">
        <ArrowLeft aria-hidden className="size-4" /> Semua berita
      </Link>
      <PageHeader title="Edit berita" />
      <PostForm
        key={post.updatedAt.toISOString()}
        id={post.id}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? "",
          content: post.content,
          coverUrl: post.coverUrl ?? "",
          coverAlt: post.coverAlt ?? "",
          categoryId: post.categoryId ?? "",
          status: post.status,
          publishedAt: dateToWibLocal(post.publishedAt),
          isFeatured: post.isFeatured,
        }}
      />
    </div>
  );
}
