import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { PublicArtwork } from "@/server/site/queries";

/**
 * Cuplikan Galeri Karya Anggota di beranda: masonry (CSS columns) dengan rasio asli gambar
 * agar tidak terjadi layout shift. Filter kategori + lightbox ada di halaman /karya (Fase 7).
 */
export function GallerySection({ artworks }: { artworks: PublicArtwork[] }) {
  if (artworks.length === 0) return null;
  return (
    <section id="karya" aria-labelledby="karya-title" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="karya-title"
          eyebrow="Galeri Karya"
          title="Karya anggota"
          tone="gold"
          intro="Sebagian karya praktisi PRAKOVI, ditampilkan atas izin perupanya."
          action={
            <ButtonLink href="/karya" variant="secondary" className="self-start md:self-auto">
              Lihat semua karya
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
          }
        />
        <ul className="reveal-items mt-12 columns-2 gap-4 md:columns-3 lg:columns-4 [&>li]:mb-4">
          {artworks.map((art) => (
            <li key={art.id} className="break-inside-avoid">
              <figure className="group relative overflow-hidden rounded-card border border-border-subtle bg-white">
                <Image
                  src={art.imageUrl}
                  alt={art.imageAlt}
                  width={art.width ?? 800}
                  height={art.height ?? 800}
                  sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
                  className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <figcaption className="border-t border-border-subtle px-3 py-2.5">
                  <span className="block truncate font-heading text-sm font-bold text-prakovi-navy">{art.title}</span>
                  <span className="block truncate text-xs text-text-muted">
                    {art.artist}
                    {art.year ? ` · ${art.year}` : ""}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
