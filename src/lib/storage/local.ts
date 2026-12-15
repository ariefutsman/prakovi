import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { isValidStorageKey, type StorageProvider } from "@/lib/storage/types";

/** Driver disk lokal. File disimpan di luar /public dan disajikan lewat route /media/[key]. */
export function createLocalStorage(dir: string): StorageProvider {
  const root = path.resolve(dir);

  function filePath(key: string) {
    if (!isValidStorageKey(key)) throw new Error(`Storage key tidak valid: ${key}`);
    return path.join(root, key);
  }

  return {
    async put(key, data) {
      await mkdir(root, { recursive: true });
      // mode 0o640: tidak ada bit eksekusi; flag "wx" mencegah menimpa file yang sudah ada.
      await writeFile(filePath(key), data, { mode: 0o640, flag: "wx" });
    },
    async get(key) {
      try {
        const data = await readFile(filePath(key));
        return { data, size: data.length };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async delete(key) {
      await rm(filePath(key), { force: true });
    },
    url(key) {
      return `/media/${key}`;
    },
  };
}
