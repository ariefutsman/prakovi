import { z } from "zod";
import "@/lib/validators/zod-setup";

// Skema formulir publik (pendaftaran anggota & kontak). Dipakai di klien dan divalidasi ulang di server action.

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .optional()
    .transform((v) => v || null);

const email = z.string().trim().min(1, "Email wajib diisi.").max(200).email("Format email tidak valid.").toLowerCase();

/** Honeypot: kolom tersembunyi yang hanya diisi bot. Diterima apa pun isinya; server yang memutuskan. */
const honeypot = z.string().max(500).optional();

const privacyConsent = z.boolean().refine((v) => v === true, "Anda perlu menyetujui Kebijakan Privasi untuk mengirim formulir.");

export const applicationSchema = z
  .object({
    fullName: z.string().trim().min(2, "Nama lengkap wajib diisi.").max(120, "Maksimal 120 karakter."),
    email,
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^$|^\+?[0-9 ()-]{8,30}$/, "Gunakan angka, spasi, +, atau tanda hubung (min. 8 digit).")
      .optional()
      .transform((v) => v || null),
    city: optionalText(80),
    province: optionalText(80),
    field: optionalText(120),
    portfolioUrl: z
      .union([
        z
          .string()
          .trim()
          .max(500)
          .url("Alamat web tidak valid.")
          .refine((v) => /^https?:\/\//i.test(v), "Gunakan alamat yang diawali http:// atau https://."),
        z.literal(""),
      ])
      .optional()
      .transform((v) => v || null),
    motivation: optionalText(1500),
    privacyConsent,
    directoryConsent: z.boolean(),
    contactConsent: z.boolean(),
    website: honeypot,
  })
  // Persetujuan kontak hanya berarti jika profil juga bersedia tampil.
  .transform((v) => ({ ...v, contactConsent: v.directoryConsent && v.contactConsent }));
export type ApplicationInput = z.input<typeof applicationSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi.").max(120, "Maksimal 120 karakter."),
  email,
  subject: optionalText(160),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(3000, "Pesan maksimal 3.000 karakter."),
  privacyConsent,
  website: honeypot,
});
export type ContactInput = z.input<typeof contactSchema>;
