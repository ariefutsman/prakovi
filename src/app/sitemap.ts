import type { MetadataRoute } from "next";
import { listPostsForSitemap } from "@/server/site/queries";
import { absoluteUrl } from "@/lib/site-url";

// Hanya halaman publik; /admin dan /api tidak dicantumkan (lihat robots.ts).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPostsForSitemap();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/berita"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/karya"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/direktori"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/daftar"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/kebijakan-privasi"), changeFrequency: "yearly", priority: 0.3 },
  ];
  return [
    ...staticRoutes,
    ...posts.map((p) => ({ url: absoluteUrl(`/berita/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
