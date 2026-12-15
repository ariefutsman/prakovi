import { z } from "zod";
import "@/lib/validators/zod-setup";

export const mediaAltSchema = z.string().trim().max(300, "Teks alternatif maksimal 300 karakter.");

export const updateMediaAltSchema = z.object({
  id: z.string().cuid(),
  alt: mediaAltSchema,
});
