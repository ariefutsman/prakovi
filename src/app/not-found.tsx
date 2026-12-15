import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { AnchorFrame } from "@/components/ui/AnchorFrame";
import { ApertureMark, BezierCurve } from "@/components/site/Decor";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata: Metadata = { title: "Halaman tidak ditemukan", robots: { index: false } };

/** 404 bertema desain: bounding box kosong ala software vektor, seolah objeknya belum digambar. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex-1 bg-canvas-grid">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <p className="text-eyebrow uppercase text-prakovi-magenta-text">Galat 404</p>
            <h1 className="mt-4 text-4xl leading-tight font-extrabold sm:text-hero">Halaman tidak ditemukan.</h1>
            <p className="mt-6 max-w-lg text-lg text-text-muted">
              Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau belum tersedia.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/" size="lg">
                Kembali ke beranda
              </ButtonLink>
              <ButtonLink href="/#kontak" size="lg" variant="secondary">
                Hubungi kami
              </ButtonLink>
            </div>
          </div>
          <AnchorFrame inset="md" className="relative mx-auto aspect-square w-full max-w-sm bg-white">
            <BezierCurve tone="text-prakovi-cyan" className="absolute inset-x-6 top-10 h-1/3 w-[calc(100%-3rem)]" />
            <div className="flex size-full items-end justify-center pb-6">
              <ApertureMark className="size-1/2 opacity-90" />
            </div>
          </AnchorFrame>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
