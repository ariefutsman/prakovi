import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/site/SectionHeading";
import { PostCard } from "@/components/site/PostCard";
import type { HomeNews } from "@/server/site/queries";

/** Berita & Artikel Terbaru (design system 6.7): 1 utama di kiri + 2 pendukung di kanan. */
export function NewsSection({ news }: { news: HomeNews }) {
  if (!news.main) return null;
  return (
    <section id="berita" aria-labelledby="berita-title" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="berita-title"
          eyebrow="Berita & Wawasan"
          title="Kabar terbaru"
          action={
            <ButtonLink href="/berita" variant="secondary" className="self-start md:self-auto">
              Semua berita
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
          }
        />
        <div className="reveal-items mt-12 grid gap-6 lg:grid-cols-12">
          <PostCard post={news.main} featured className="lg:col-span-7" />
          {news.others.length > 0 && (
            <div className="grid gap-6 lg:col-span-5">
              {news.others.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
