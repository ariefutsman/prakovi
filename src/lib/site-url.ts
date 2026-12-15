/*
 * URL publik situs (tanpa garis miring di akhir). Urutan sumber:
 * 1. NEXT_PUBLIC_SITE_URL (domain resmi; isi di produksi),
 * 2. VERCEL_PROJECT_PRODUCTION_URL (diisi otomatis oleh Vercel, mis. prakovi.vercel.app),
 * 3. localhost untuk development.
 */
const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelProductionUrl ? `https://${vercelProductionUrl}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** Ubah path relatif ("/media/x.webp") menjadi URL absolut; URL absolut dibiarkan. */
export function absoluteUrl(path: string) {
  return /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
