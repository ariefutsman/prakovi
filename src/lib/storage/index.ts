import "server-only";
import { createLocalStorage } from "@/lib/storage/local";
import { createVercelBlobStorage } from "@/lib/storage/vercel-blob";
import type { StorageProvider } from "@/lib/storage/types";

let instance: StorageProvider | undefined;

/**
 * Driver dipilih dari env STORAGE_DRIVER: "local" (disk, untuk VPS/Docker) atau "vercel-blob".
 * Di Vercel (env VERCEL terisi otomatis) bawaannya "vercel-blob", karena disk Vercel tidak permanen.
 * Untuk S3/R2: tambahkan driver baru yang mengimplementasikan StorageProvider, lalu daftarkan di sini.
 */
export function getStorage(): StorageProvider {
  if (instance) return instance;
  const driver = process.env.STORAGE_DRIVER ?? (process.env.VERCEL ? "vercel-blob" : "local");
  switch (driver) {
    case "local":
      instance = createLocalStorage(process.env.UPLOAD_DIR ?? "./uploads");
      return instance;
    case "vercel-blob":
      instance = createVercelBlobStorage();
      return instance;
    default:
      throw new Error(`STORAGE_DRIVER "${driver}" belum didukung.`);
  }
}
