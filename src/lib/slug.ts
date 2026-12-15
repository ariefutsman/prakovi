/** "Klinik HAKI & Tarif Desain 2026!" → "klinik-haki-tarif-desain-2026" */
export function slugify(input: string, maxLength = 80) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // buang diakritik
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
