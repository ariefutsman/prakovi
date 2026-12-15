import { z } from "zod";
import "@/lib/validators/zod-setup";
import { SLUG_PATTERN } from "@/lib/slug";

// Skema validasi seluruh modul konten admin. Dipakai di form (klien) dan server action (server).

const text = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .optional()
    .transform((v) => v || null);

/** Gambar wajib berasal dari Media Library (/media/<uuid>.webp|svg). */
const mediaUrl = z
  .string()
  .trim()
  .regex(/^\/media\/[0-9a-f-]{36}\.(webp|svg)$/, "Pilih gambar dari Media Library.");
const optionalMediaUrl = z
  .union([mediaUrl, z.literal("")])
  .optional()
  .transform((v) => v || null);

const externalUrl = z
  .string()
  .trim()
  .max(500)
  .url("Alamat web tidak valid.")
  .refine((v) => /^https?:\/\//i.test(v), "Gunakan alamat yang diawali http:// atau https://.");
const optionalExternalUrl = z
  .union([externalUrl, z.literal("")])
  .optional()
  .transform((v) => v || null);

export const accentSchema = z.enum(["MAGENTA", "CYAN", "GOLD"]);
export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const idSchema = z.string().cuid();
export const idListSchema = z.array(idSchema).min(1).max(500);

// ---------- Pengaturan Situs ----------

const SOCIAL_KEYS = ["instagram", "linkedin", "youtube", "facebook", "tiktok", "x"] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];
export const SOCIAL_LABELS: Record<SocialKey, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  facebook: "Facebook",
  tiktok: "TikTok",
  x: "X (Twitter)",
};

export const siteSettingSchema = z.object({
  siteName: text("Nama situs", 100),
  tagline: optionalText(200),
  heroEyebrow: optionalText(120),
  heroHeadline: optionalText(160),
  heroSubheadline: optionalText(400),
  contactEmail: z
    .union([z.string().trim().toLowerCase().email("Format email tidak valid."), z.literal("")])
    .optional()
    .transform((v) => v || null),
  contactPhone: optionalText(40),
  address: optionalText(400),
  socialLinks: z.object(
    Object.fromEntries(SOCIAL_KEYS.map((k) => [k, optionalExternalUrl])) as Record<SocialKey, typeof optionalExternalUrl>,
  ),
  seoTitle: optionalText(70),
  seoDescription: optionalText(160),
  logoUrl: optionalMediaUrl,
  ogImageUrl: optionalMediaUrl,
});
export type SiteSettingInput = z.input<typeof siteSettingSchema>;

// ---------- Statistik ----------

export const statSchema = z.object({
  value: text("Angka", 20),
  label: text("Label", 60),
  isVisible: z.boolean(),
});
export type StatInput = z.input<typeof statSchema>;

// ---------- Tentang & Pilar ----------

export const aboutSchema = z.object({
  history: optionalText(5000),
  vision: optionalText(2000),
  mission: optionalText(5000),
});
export type AboutInput = z.input<typeof aboutSchema>;

export const PILLAR_ICONS = ["shield", "badge", "network", "megaphone", "pen", "aperture"] as const;
export type PillarIcon = (typeof PILLAR_ICONS)[number];
export const toPillarIcon = (v: string | null): PillarIcon =>
  v && (PILLAR_ICONS as readonly string[]).includes(v) ? (v as PillarIcon) : "shield";
export const pillarSchema = z.object({
  title: text("Judul", 100),
  description: optionalText(600),
  icon: z.enum(PILLAR_ICONS),
  accent: accentSchema,
});
export type PillarInput = z.input<typeof pillarSchema>;

// ---------- Program ----------

export const programSchema = z.object({
  title: text("Judul", 120),
  summary: optionalText(300),
  description: optionalText(5000),
  imageUrl: optionalMediaUrl,
  imageAlt: optionalText(300),
  accent: accentSchema,
  status: publishStatusSchema,
});
export type ProgramInput = z.input<typeof programSchema>;

// ---------- Galeri Karya ----------

const currentYear = new Date().getFullYear();

export const artworkSchema = z
  .object({
    title: text("Judul karya", 150),
    artist: z.string().trim().max(120),
    category: z.string().trim().max(60),
    year: z
      .union([z.coerce.number().int().min(1900, "Tahun tidak valid.").max(currentYear + 1, "Tahun tidak valid."), z.literal("")])
      .optional()
      .transform((v) => (v === "" || v === undefined ? null : v)),
    imageUrl: mediaUrl,
    imageAlt: z.string().trim().max(300),
    status: publishStatusSchema,
  })
  .superRefine((v, ctx) => {
    // Draf boleh belum lengkap (hasil unggah massal); karya tayang wajib lengkap termasuk alt text.
    if (v.status !== "PUBLISHED") return;
    if (!v.artist) ctx.addIssue({ code: "custom", path: ["artist"], message: "Nama perupa wajib diisi sebelum ditayangkan." });
    if (!v.category) ctx.addIssue({ code: "custom", path: ["category"], message: "Kategori wajib diisi sebelum ditayangkan." });
    if (!v.imageAlt) ctx.addIssue({ code: "custom", path: ["imageAlt"], message: "Teks alternatif wajib diisi sebelum ditayangkan." });
  });
export type ArtworkInput = z.input<typeof artworkSchema>;

export const artworkDraftSchema = z.object({
  imageUrl: mediaUrl,
  originalName: z.string().trim().max(255),
  imageAlt: z.string().trim().max(300).optional(),
});

// ---------- Berita ----------

export const postCategorySchema = z.object({
  name: text("Nama kategori", 50),
  accent: accentSchema,
});
export type PostCategoryInput = z.input<typeof postCategorySchema>;

export const postSchema = z.object({
  title: text("Judul", 200),
  slug: z
    .string()
    .trim()
    .max(80)
    .refine((v) => v === "" || SLUG_PATTERN.test(v), "Slug hanya huruf kecil, angka, dan tanda hubung."),
  excerpt: optionalText(300),
  content: z.string().max(200_000, "Isi terlalu panjang."),
  coverUrl: optionalMediaUrl,
  coverAlt: optionalText(300),
  categoryId: z
    .union([idSchema, z.literal("")])
    .optional()
    .transform((v) => v || null),
  status: publishStatusSchema,
  // datetime-local dari browser ("2026-12-20T09:00"), diartikan sebagai WIB.
  publishedAt: z
    .union([z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Tanggal tidak valid."), z.literal("")])
    .optional(),
  isFeatured: z.boolean(),
});
export type PostInput = z.input<typeof postSchema>;

// ---------- Pengurus ----------

export const BOARD_GROUPS = ["PENGURUS", "DEWAN_PAKAR"] as const;
export const BOARD_GROUP_LABELS: Record<(typeof BOARD_GROUPS)[number], string> = {
  PENGURUS: "Pengurus",
  DEWAN_PAKAR: "Dewan Pakar",
};

export const boardMemberSchema = z.object({
  name: text("Nama", 120),
  position: text("Jabatan", 120),
  group: z.enum(BOARD_GROUPS),
  photoUrl: optionalMediaUrl,
  photoAlt: optionalText(300),
  accent: accentSchema,
  status: publishStatusSchema,
});
export type BoardMemberInput = z.input<typeof boardMemberSchema>;

// ---------- Mitra ----------

export const partnerSchema = z.object({
  name: text("Nama mitra", 150),
  logoUrl: optionalMediaUrl,
  websiteUrl: optionalExternalUrl,
  status: publishStatusSchema,
});
export type PartnerInput = z.input<typeof partnerSchema>;

// ---------- FAQ ----------

export const faqSchema = z.object({
  question: text("Pertanyaan", 300),
  answer: text("Jawaban", 3000),
  status: publishStatusSchema,
});
export type FaqInput = z.input<typeof faqSchema>;

// ---------- Direktori Anggota ----------

const optionalEmail = z
  .union([z.string().trim().max(200).email("Format email tidak valid."), z.literal("")])
  .optional()
  .transform((v) => v || null);

/**
 * Profil publik anggota (CLAUDE.md Bagian 5): hanya tampil jika publicConsent dicentang,
 * dan kontak hanya tampil dengan persetujuan terpisah (showContactConsent).
 */
export const memberProfileSchema = z
  .object({
    displayName: text("Nama tampilan", 120),
    field: optionalText(120),
    city: optionalText(80),
    portfolioUrl: optionalExternalUrl,
    publicConsent: z.boolean(),
    showContactConsent: z.boolean(),
    contactEmail: optionalEmail,
    contactPhone: optionalText(40),
  })
  .superRefine((v, ctx) => {
    if (v.showContactConsent && !v.publicConsent) {
      ctx.addIssue({ code: "custom", path: ["showContactConsent"], message: "Kontak hanya bisa ditampilkan jika profil juga disetujui tampil." });
    }
    if (v.showContactConsent && !v.contactEmail && !v.contactPhone) {
      ctx.addIssue({ code: "custom", path: ["contactEmail"], message: "Isi email atau telepon yang disetujui untuk ditampilkan." });
    }
  });
export type MemberProfileInput = z.input<typeof memberProfileSchema>;
