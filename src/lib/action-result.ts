// Bentuk hasil standar server action: pesan ramah untuk pengguna, detail hanya di log server.
export type ActionResult<T = undefined> =
  | ({ ok: true; message?: string } & (T extends undefined ? { data?: undefined } : { data: T }))
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export const GENERIC_ERROR = "Terjadi kesalahan. Silakan coba lagi.";
