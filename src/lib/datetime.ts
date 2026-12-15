// Zona waktu situs: WIB (Asia/Jakarta, UTC+7, tanpa DST). Input <input type="datetime-local">
// tidak membawa zona waktu, jadi selalu diartikan sebagai WIB agar konsisten di server mana pun.

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/** "2026-12-20T09:00" (WIB) → Date (UTC). */
export function wibLocalToDate(value: string): Date {
  const [date, time] = value.split("T") as [string, string];
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [hh, mm] = time.split(":").map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - WIB_OFFSET_MS);
}

/** Date → "2026-12-20T09:00" (WIB) untuk nilai awal datetime-local. */
export function dateToWibLocal(date: Date | null | undefined): string {
  if (!date) return "";
  return new Date(date.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 16);
}

export const wibDateTimeFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});
