import "server-only";
import { BlobNotFoundError, del, get, put } from "@vercel/blob";
import { isValidStorageKey, type StorageProvider } from "@/lib/storage/types";

/*
 * Driver Vercel Blob (store dengan akses "Private"). File tidak bisa dibuka langsung dari
 * domain Blob; semuanya tetap disajikan lewat route /media/[key] beserta header keamanannya,
 * jadi URL yang tersimpan di database sama dengan driver disk lokal.
 * Token dibaca otomatis dari env BLOB_READ_WRITE_TOKEN (diisi Vercel saat store dihubungkan).
 */
const PREFIX = "media/";

function pathname(key: string) {
  if (!isValidStorageKey(key)) throw new Error(`Storage key tidak valid: ${key}`);
  return PREFIX + key;
}

export function createVercelBlobStorage(): StorageProvider {
  return {
    async put(key, data, contentType) {
      // allowOverwrite false (bawaan): key UUID tidak pernah dipakai ulang.
      await put(pathname(key), data, { access: "private", addRandomSuffix: false, contentType });
    },
    async get(key) {
      const result = await get(pathname(key), { access: "private" });
      if (!result || result.statusCode !== 200) return null;
      const data = Buffer.from(await new Response(result.stream).arrayBuffer());
      return { data, size: data.length };
    },
    async delete(key) {
      try {
        await del(pathname(key));
      } catch (error) {
        if (!(error instanceof BlobNotFoundError)) throw error;
      }
    },
    url(key) {
      return `/media/${key}`;
    },
  };
}
