import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AnchorFrame } from "@/components/ui/AnchorFrame";
import { ButtonLink } from "@/components/ui/Button";
import { ApertureMark, BezierCurve, GeoShard } from "@/components/site/Decor";
import { JOIN_HREF } from "@/components/site/nav";
import type { PublicArtwork } from "@/server/site/queries";
import { cn } from "@/lib/cn";

type HeroProps = {
  eyebrow: string | null | undefined;
  headline: string | null | undefined;
  subheadline: string | null | undefined;
  artworks: PublicArtwork[];
};

/** Hero 2 kolom asimetris (design system 6.2). Teks dari Pengaturan Situs; kolase dari karya galeri yang tayang. */
export function Hero({ eyebrow, headline, subheadline, artworks }: HeroProps) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-canvas-grid">
      <BezierCurve
        tone="text-prakovi-cyan"
        className="absolute -right-24 top-6 hidden h-56 w-xl opacity-60 lg:block"
        points={[
          [8, 180],
          [150, 190],
          [180, 20],
          [392, 16],
        ]}
      />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-6">
          {eyebrow && (
            <p className="flex items-center gap-2 text-eyebrow uppercase text-prakovi-magenta-text">
              <span aria-hidden className="size-2 shrink-0 border border-current bg-white" />
              {eyebrow}
            </p>
          )}
          <h1 id="hero-title" className="mt-5 text-4xl leading-tight font-extrabold text-balance sm:text-hero">
            {headline ?? "PRAKOVI"}
          </h1>
          {subheadline && <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-muted">{subheadline}</p>}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={JOIN_HREF} size="lg">
              Daftar Keanggotaan
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
            <ButtonLink href="/#tentang" size="lg" variant="secondary">
              Pelajari Profil
            </ButtonLink>
          </div>
        </div>

        <div className="hero-rise relative lg:col-span-6 lg:pl-6">
          <GeoShard className="absolute -left-4 -top-6 size-28 text-prakovi-gold sm:-left-8 sm:size-36" />
          <GeoShard className="absolute -bottom-8 -right-3 size-24 rotate-180 text-prakovi-magenta sm:size-32" />
          <AnchorFrame inset="md" className="relative bg-white/70">
            <HeroCollage artworks={artworks} />
          </AnchorFrame>
        </div>
      </div>
    </section>
  );
}

function Tile({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={cn("relative overflow-hidden rounded-card", className)}>{children}</div>;
}

function ArtworkTile({ art, className, priority = false, sizes }: { art: PublicArtwork; className?: string; priority?: boolean; sizes: string }) {
  return (
    <Tile className={cn("bg-border-subtle", className)}>
      <Image src={art.imageUrl} alt={art.imageAlt} fill priority={priority} sizes={sizes} className="object-cover" />
    </Tile>
  );
}

/** Kolase 4 petak. Petak tanpa karya diisi komposisi geometris (dekoratif, disembunyikan dari pembaca layar). */
function HeroCollage({ artworks }: { artworks: PublicArtwork[] }) {
  const [a, b, c] = artworks;
  return (
    <div className="grid aspect-square grid-cols-6 grid-rows-6 gap-3 sm:aspect-[5/4]">
      {a ? (
        <ArtworkTile art={a} priority sizes="(min-width: 1024px) 380px, 66vw" className="col-span-4 row-span-4" />
      ) : (
        <Tile className="col-span-4 row-span-4 bg-prakovi-navy">
          <BezierCurve tone="text-prakovi-gold" nodeFill="#14213D" className="absolute inset-x-4 bottom-6 h-1/2 w-[calc(100%-2rem)]" />
          <ApertureMark className="absolute -right-10 -top-10 size-48 sm:size-56" ringClassName="text-white/40" />
        </Tile>
      )}

      <Tile className="col-span-2 row-span-3 flex items-center justify-center border border-border-subtle bg-white">
        <ApertureMark className="size-4/5" />
      </Tile>

      {b ? (
        <ArtworkTile art={b} sizes="(min-width: 1024px) 190px, 33vw" className="col-span-2 row-span-3" />
      ) : (
        <Tile className="col-span-2 row-span-3 bg-prakovi-gold">
          <GeoShard className="absolute -bottom-4 -left-4 size-3/4 text-prakovi-magenta" />
        </Tile>
      )}

      {c ? (
        <ArtworkTile art={c} sizes="(min-width: 1024px) 380px, 66vw" className="col-span-4 row-span-2" />
      ) : (
        <Tile className="col-span-4 row-span-2 bg-prakovi-cyan">
          <BezierCurve
            tone="text-white"
            nodeFill="#2A9D8F"
            handles={false}
            className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)]"
            points={[
              [8, 150],
              [140, 0],
              [250, 200],
              [392, 60],
            ]}
          />
        </Tile>
      )}
    </div>
  );
}
