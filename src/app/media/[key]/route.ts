import { getStorage } from "@/lib/storage";
import { isValidStorageKey } from "@/lib/storage/types";
import { contentTypeForKey } from "@/lib/upload/process";

/**
 * Menyajikan file unggahan. File tidak pernah dieksekusi: hanya key berpola UUID yang diterima,
 * Content-Type ditentukan server, dan CSP sandbox mencegah script (penting untuk SVG/PDF).
 */
export async function GET(_req: Request, ctx: RouteContext<"/media/[key]">) {
  const { key } = await ctx.params;
  if (!isValidStorageKey(key)) return new Response("Not found", { status: 404 });

  const file = await getStorage().get(key);
  if (!file) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "Content-Type": contentTypeForKey(key),
    "Content-Length": String(file.size),
    // Nama file acak (UUID) tidak pernah berubah isinya → aman di-cache selamanya.
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
    "Cross-Origin-Resource-Policy": "same-site",
  });
  if (key.endsWith(".pdf")) headers.set("Content-Disposition", `attachment; filename="${key}"`);

  return new Response(new Uint8Array(file.data), { headers });
}
