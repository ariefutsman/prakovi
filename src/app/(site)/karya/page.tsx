import type { Metadata } from "next";
import { SitePageHeader } from "@/components/site/PageHeader";
import { GalleryBrowser } from "@/components/site/GalleryBrowser";
import { listAllPublishedArtworks } from "@/server/site/queries";

export const metadata: Metadata = {
  title: "Galeri Karya Anggota",
  description: "Karya praktisi komunikasi visual anggota PRAKOVI.",
  alternates: { canonical: "/karya" },
};

export default async function GalleryPage() {
  const artworks = await listAllPublishedArtworks();
  return (
    <>
      <SitePageHeader
        eyebrow="Galeri Karya"
        title="Karya anggota PRAKOVI"
        intro="Karya praktisi komunikasi visual yang ditampilkan atas izin perupanya. Pilih karya untuk melihat lebih besar."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {artworks.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-subtle bg-white p-10 text-center font-heading text-lg font-bold text-prakovi-navy">
            Belum ada karya yang ditampilkan.
          </p>
        ) : (
          <GalleryBrowser items={artworks} />
        )}
      </div>
    </>
  );
}
