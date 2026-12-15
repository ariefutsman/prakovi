import "server-only";
import { prisma } from "@/lib/prisma";

export type MediaUsage = { module: string; label: string };

/**
 * Mencari konten yang masih memakai URL media ini. Saat menambah kolom gambar baru di skema,
 * tambahkan juga pengecekannya di sini agar file tidak terhapus selagi dipakai.
 */
export async function findMediaUsage(url: string): Promise<MediaUsage[]> {
  const [settings, programs, artworks, posts, board, partners] = await Promise.all([
    prisma.siteSetting.findMany({ where: { OR: [{ logoUrl: url }, { ogImageUrl: url }] }, select: { siteName: true } }),
    prisma.program.findMany({ where: { imageUrl: url }, select: { title: true } }),
    prisma.artwork.findMany({ where: { imageUrl: url }, select: { title: true } }),
    prisma.post.findMany({
      where: { OR: [{ coverUrl: url }, { content: { contains: url } }] },
      select: { title: true },
    }),
    prisma.boardMember.findMany({ where: { photoUrl: url }, select: { name: true } }),
    prisma.partner.findMany({ where: { logoUrl: url }, select: { name: true } }),
  ]);

  return [
    ...settings.map((s) => ({ module: "Pengaturan Situs", label: s.siteName })),
    ...programs.map((p) => ({ module: "Program", label: p.title })),
    ...artworks.map((a) => ({ module: "Galeri Karya", label: a.title })),
    ...posts.map((p) => ({ module: "Berita", label: p.title })),
    ...board.map((b) => ({ module: "Pengurus", label: b.name })),
    ...partners.map((p) => ({ module: "Mitra", label: p.name })),
  ];
}
