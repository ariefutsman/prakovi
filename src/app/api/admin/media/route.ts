import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";
import { hitRateLimit } from "@/lib/rate-limit";
import { maxUploadBytes, processUpload, UploadError } from "@/lib/upload/process";
import { mediaAltSchema } from "@/lib/validators/media";
import { getSessionUser } from "@/server/auth/session";

const UPLOADS_PER_WINDOW = 120;
const WINDOW_SEC = 10 * 60;

function fail(status: number, message: string) {
  return NextResponse.json({ ok: false, message }, { status });
}

// Tolak permintaan lintas situs (lapisan tambahan selain cookie SameSite).
function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Upload satu file per permintaan (klien mengirim beberapa file secara berurutan). */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return fail(403, "Permintaan ditolak.");

  const user = await getSessionUser();
  if (!user) return fail(401, "Sesi berakhir. Silakan masuk kembali.");
  if (user.mustChangePassword) return fail(403, "Ganti kata sandi Anda terlebih dahulu.");

  const limit = await hitRateLimit(`upload:user:${user.id}`, UPLOADS_PER_WINDOW, WINDOW_SEC);
  if (!limit.ok) return fail(429, "Terlalu banyak unggahan. Coba lagi beberapa menit lagi.");

  // Tolak lebih awal jika ukuran body jelas melebihi batas (+ ruang untuk header multipart).
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxUploadBytes() + 64 * 1024) return fail(413, "Ukuran file melebihi batas.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "Data unggahan tidak valid.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "File tidak ditemukan.");
  const alt = mediaAltSchema.safeParse(form.get("alt") ?? "");
  if (!alt.success) return fail(400, alt.error.issues[0]?.message ?? "Teks alternatif tidak valid.");

  try {
    const processed = await processUpload(file.name, file.type, Buffer.from(await file.arrayBuffer()));
    const storage = getStorage();
    await storage.put(processed.key, processed.data, processed.contentType);
    try {
      const asset = await prisma.mediaAsset.create({
        data: {
          storageKey: processed.key,
          url: storage.url(processed.key),
          originalName: file.name.slice(0, 255),
          mimeType: processed.contentType,
          sizeBytes: processed.data.length,
          width: processed.width,
          height: processed.height,
          alt: alt.data || null,
          uploadedById: user.id,
        },
        select: { id: true, url: true, mimeType: true, width: true, height: true, alt: true, originalName: true },
      });
      revalidatePath("/admin/media");
      return NextResponse.json({ ok: true, asset }, { status: 201 });
    } catch (error) {
      await storage.delete(processed.key); // jangan tinggalkan file yatim
      throw error;
    }
  } catch (error) {
    if (error instanceof UploadError) return fail(400, error.message);
    console.error("[upload]", error);
    return fail(500, "Gagal mengunggah file. Silakan coba lagi.");
  }
}
