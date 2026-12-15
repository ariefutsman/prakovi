import type { Accent } from "@/components/ui/Card";

type AccentColor = "MAGENTA" | "CYAN" | "GOLD";

/** Enum AccentColor (database) → nama aksen komponen UI. */
export function toAccent(color: AccentColor): Accent {
  return color.toLowerCase() as Accent;
}

/** Warna aksen non-teks (blok dekoratif, ikon besar). Teks kecil wajib memakai ACCENT_TEXT. */
export const ACCENT_BG: Record<Accent, string> = {
  magenta: "bg-prakovi-magenta",
  cyan: "bg-prakovi-cyan",
  gold: "bg-prakovi-gold",
};

/** Varian gelap untuk teks kecil berwarna (CLAUDE.md 4.3). */
export const ACCENT_TEXT: Record<Accent, string> = {
  magenta: "text-prakovi-magenta-text",
  cyan: "text-prakovi-cyan-text",
  gold: "text-prakovi-gold-text",
};

/** Nilai yang masih berupa placeholder "[ISI: ...]" ditampilkan apa adanya, tetapi tidak dijadikan tautan. */
export function isFilled(value: string | null | undefined): value is string {
  return !!value && !value.trim().startsWith("[ISI");
}

/** Teks multi-baris → daftar baris yang tidak kosong. */
export function lines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export const SOCIAL_ORDER = ["instagram", "linkedin", "youtube", "facebook", "tiktok", "x"] as const;

/** socialLinks (JSON bebas di database) → daftar tautan valid http(s) sesuai urutan tetap. */
export function socialEntries(json: unknown, labels: Record<(typeof SOCIAL_ORDER)[number], string>) {
  if (!json || typeof json !== "object") return [];
  const record = json as Record<string, unknown>;
  return SOCIAL_ORDER.flatMap((key) => {
    const url = record[key];
    return typeof url === "string" && /^https?:\/\//.test(url) ? [{ key, label: labels[key], url }] : [];
  });
}

export const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
