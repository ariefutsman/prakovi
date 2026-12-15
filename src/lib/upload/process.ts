import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

export type UploadKind = "jpeg" | "png" | "webp" | "svg" | "pdf";

export class UploadError extends Error {}

export type ProcessedUpload = {
  key: string;
  data: Buffer;
  contentType: string;
  width: number | null;
  height: number | null;
};

const EXTENSIONS: Record<string, UploadKind> = {
  jpg: "jpeg",
  jpeg: "jpeg",
  png: "png",
  webp: "webp",
  svg: "svg",
  pdf: "pdf",
};

const MAX_DIMENSION = 2560; // sisi terpanjang gambar raster yang disimpan
const MAX_INPUT_PIXELS = 60_000_000; // cegah "decompression bomb"
const MAX_SVG_BYTES = 2 * 1024 * 1024;

const DEFAULT_MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
// Vercel menolak request di atas 4,5 MB sebelum sampai ke aplikasi; sisakan ruang untuk data form.
const VERCEL_MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Batas ukuran upload: env UPLOAD_MAX_BYTES (mis. 10 MB di VPS), bawaan 4 MB, maks. 4 MB di Vercel. */
export function maxUploadBytes() {
  const fromEnv = Number(process.env.UPLOAD_MAX_BYTES);
  const configured = Number.isFinite(fromEnv) && fromEnv > 0 ? fromEnv : DEFAULT_MAX_UPLOAD_BYTES;
  return process.env.VERCEL ? Math.min(configured, VERCEL_MAX_UPLOAD_BYTES) : configured;
}

/** Deteksi tipe dari isi file (magic bytes), bukan dari nama atau MIME kiriman klien. */
function sniff(buf: Buffer): UploadKind | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length >= 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "webp";
  if (buf.length >= 5 && buf.toString("latin1", 0, 5) === "%PDF-") return "pdf";
  const head = buf.subarray(0, 1024).toString("utf8").replace(/^﻿/, "").trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(head)) return "svg";
  return null;
}

// Pola berbahaya di SVG: script, event handler, konten HTML tersemat, entitas XML (XXE),
// dan referensi ke sumber eksternal. File yang mengandungnya ditolak (bukan "dibersihkan").
const SVG_FORBIDDEN: Array<[RegExp, string]> = [
  [/<script/i, "script"],
  [/\son[a-z]+\s*=/i, "event handler"],
  [/javascript:/i, "javascript: URL"],
  [/<foreignObject/i, "foreignObject"],
  [/<(iframe|embed|object|audio|video|canvas)\b/i, "elemen tersemat"],
  [/<!(DOCTYPE|ENTITY)/i, "DOCTYPE/ENTITY"],
  [/(?:xlink:)?href\s*=\s*["']\s*(?!#|data:image\/(?:png|jpeg|webp);)/i, "tautan eksternal"],
  [/url\(\s*["']?\s*(?!#)[^\s"')]/i, "url() eksternal"],
  [/@import/i, "@import"],
];

function assertSafeSvg(text: string) {
  for (const [pattern, label] of SVG_FORBIDDEN) {
    if (pattern.test(text)) throw new UploadError(`SVG ditolak karena mengandung ${label}. Ekspor ulang sebagai SVG polos.`);
  }
}

/**
 * Validasi + proses file unggahan. Gambar raster dikonversi ke WebP (metadata/EXIF dibuang,
 * orientasi diterapkan, ukuran dibatasi). SVG divalidasi ketat; PDF disimpan apa adanya.
 */
export async function processUpload(fileName: string, mimeType: string, buf: Buffer): Promise<ProcessedUpload> {
  if (buf.length === 0) throw new UploadError("File kosong.");
  if (buf.length > maxUploadBytes()) {
    throw new UploadError(`Ukuran file melebihi batas ${Math.round(maxUploadBytes() / 1024 / 1024)} MB.`);
  }

  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  const byExtension = EXTENSIONS[ext];
  const byContent = sniff(buf);
  if (!byExtension || !byContent) throw new UploadError("Tipe file tidak didukung. Gunakan JPG, PNG, WebP, SVG, atau PDF.");
  if (byExtension !== byContent) throw new UploadError("Ekstensi file tidak sesuai dengan isinya.");
  // MIME dari klien hanya pemeriksaan tambahan (bisa dipalsukan), tetap harus konsisten.
  const expectedMime = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml", pdf: "application/pdf" }[byContent];
  if (mimeType && mimeType !== "application/octet-stream" && mimeType !== expectedMime) {
    throw new UploadError("Tipe file tidak sesuai dengan isinya.");
  }

  const id = randomUUID();

  if (byContent === "pdf") {
    return { key: `${id}.pdf`, data: buf, contentType: "application/pdf", width: null, height: null };
  }

  if (byContent === "svg") {
    if (buf.length > MAX_SVG_BYTES) throw new UploadError("SVG maksimal 2 MB.");
    assertSafeSvg(buf.toString("utf8"));
    try {
      const meta = await sharp(buf).metadata(); // memastikan SVG valid dan dapat dirender
      return { key: `${id}.svg`, data: buf, contentType: "image/svg+xml", width: meta.width ?? null, height: meta.height ?? null };
    } catch {
      throw new UploadError("File SVG rusak atau tidak dapat dibaca.");
    }
  }

  try {
    const { data, info } = await sharp(buf, { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error", animated: false })
      .rotate() // terapkan orientasi EXIF sebelum metadata dibuang
      .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 }) // sharp membuang seluruh metadata (EXIF, GPS) secara default
      .toBuffer({ resolveWithObject: true });
    return { key: `${id}.webp`, data, contentType: "image/webp", width: info.width, height: info.height };
  } catch {
    throw new UploadError("Gambar rusak, terlalu besar resolusinya, atau tidak dapat diproses.");
  }
}

export function contentTypeForKey(key: string) {
  if (key.endsWith(".webp")) return "image/webp";
  if (key.endsWith(".svg")) return "image/svg+xml";
  if (key.endsWith(".pdf")) return "application/pdf";
  return "application/octet-stream";
}
