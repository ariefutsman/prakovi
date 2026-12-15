/**
 * Abstraksi penyimpanan file unggahan. Pemanggil hanya mengenal `key` (nama file acak)
 * sehingga driver (disk lokal, S3, Cloudflare R2) bisa diganti tanpa mengubah kode lain.
 */
export interface StorageProvider {
  put(key: string, data: Buffer, contentType: string): Promise<void>;
  /** null jika file tidak ada. */
  get(key: string): Promise<{ data: Buffer; size: number } | null>;
  /** Tidak error jika file sudah tidak ada. */
  delete(key: string): Promise<void>;
  /** URL publik untuk menampilkan file. */
  url(key: string): string;
}

// Hanya key hasil sistem (UUID + ekstensi yang diizinkan) yang diterima — mencegah path traversal.
export const STORAGE_KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|svg|pdf)$/;

export function isValidStorageKey(key: string) {
  return STORAGE_KEY_PATTERN.test(key);
}
