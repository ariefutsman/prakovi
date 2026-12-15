import "server-only";
import { prisma } from "@/lib/prisma";

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number };

/**
 * Rate limit fixed-window yang disimpan di database (tetap berlaku walau server restart
 * atau berjalan di beberapa proses). Setiap panggilan menghitung satu percobaan.
 */
export async function hitRateLimit(key: string, limit: number, windowSec: number): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const row = await prisma.rateLimit.findUnique({ where: { key } });

  if (!row || row.resetAt <= now) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: 1, resetAt },
    });
    return { ok: true };
  }

  if (row.count >= limit) {
    return { ok: false, retryAfterSec: Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000) };
  }

  await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return { ok: true };
}

export async function clearRateLimit(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}

/** IP klien dari header proxy (Nginx/Vercel). Fallback "unknown" agar tetap terbatasi bersama. */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}
