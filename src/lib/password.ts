import "server-only";
import { randomInt } from "node:crypto";
import argon2 from "argon2";

// Parameter argon2id (rekomendasi OWASP: m=19 MiB, t=2, p=1).
const HASH_OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export function hashPassword(password: string) {
  return argon2.hash(password, HASH_OPTIONS);
}

export async function verifyPassword(hash: string, password: string) {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

// Hash tiruan agar waktu respons sama saat email tidak terdaftar (mencegah enumerasi akun).
let dummyHash: Promise<string> | undefined;
export async function verifyDummy(password: string) {
  dummyHash ??= hashPassword("dummy-password-for-timing");
  await verifyPassword(await dummyHash, password);
  return false;
}

/** Password sementara acak (tanpa karakter yang mirip: 0/O, 1/l/I). */
export function generateTempPassword(length = 16) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  return Array.from({ length }, () => chars[randomInt(chars.length)]).join("");
}
