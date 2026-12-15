import type { Metadata } from "next";
import { Hero } from "@/components/site/Hero";
import { MetricsBar } from "@/components/site/MetricsBar";
import { AboutSection } from "@/components/site/AboutSection";
import { ProgramsSection } from "@/components/site/ProgramsSection";
import { GallerySection } from "@/components/site/GallerySection";
import { BoardSection } from "@/components/site/BoardSection";
import { NewsSection } from "@/components/site/NewsSection";
import { PartnersSection } from "@/components/site/PartnersSection";
import { FaqSection } from "@/components/site/FaqSection";
import { ClosingCta } from "@/components/site/ClosingCta";
import { ContactSection } from "@/components/site/ContactSection";
import {
  getAboutWithPillars,
  getHomeNews,
  getLatestArtworks,
  getPublishedBoard,
  getPublishedFaqs,
  getPublishedPartners,
  getPublishedPrograms,
  getSiteSettings,
  getVisibleStats,
} from "@/server/site/queries";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const title = s?.seoTitle ?? "PRAKOVI — Perkumpulan Praktisi Komunikasi Visual Indonesia";
  const description = s?.seoDescription ?? undefined;
  const images = s?.ogImageUrl ? [{ url: s.ogImageUrl }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { title, description, url: "/", ...(images && { images }) },
    twitter: { title, description, ...(images && { images: images.map((i) => i.url) }) },
  };
}

/** Beranda: urutan section mengikuti CLAUDE.md Bagian 5. Section tanpa data tayang disembunyikan. */
export default async function HomePage() {
  const [settings, stats, aboutData, programs, artworks, board, news, partners, faqs] = await Promise.all([
    getSiteSettings(),
    getVisibleStats(),
    getAboutWithPillars(),
    getPublishedPrograms(),
    getLatestArtworks(8),
    getPublishedBoard(),
    getHomeNews(),
    getPublishedPartners(),
    getPublishedFaqs(),
  ]);

  return (
    <>
      <Hero
        eyebrow={settings?.heroEyebrow}
        headline={settings?.heroHeadline}
        subheadline={settings?.heroSubheadline}
        artworks={artworks.slice(0, 3)}
      />
      <MetricsBar stats={stats} />
      <AboutSection {...aboutData} />
      <ProgramsSection programs={programs} />
      <GallerySection artworks={artworks} />
      <BoardSection members={board} />
      <NewsSection news={news} />
      <PartnersSection partners={partners} />
      <FaqSection faqs={faqs} />
      <ClosingCta />
      <ContactSection address={settings?.address} email={settings?.contactEmail} phone={settings?.contactPhone} />
    </>
  );
}
