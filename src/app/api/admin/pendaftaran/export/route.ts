import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { getSessionUser } from "@/server/auth/session";
import { listApplicationsForExport } from "@/server/applications/queries";

const paramsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
});

/** Sel CSV aman: dikutip, dan nilai berawalan = + - @ diberi ' agar tidak dieksekusi sebagai rumus spreadsheet. */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const COLUMNS = [
  ["Tanggal daftar (UTC)", "createdAt"],
  ["Nama lengkap", "fullName"],
  ["Email", "email"],
  ["Telepon", "phone"],
  ["Kota", "city"],
  ["Provinsi", "province"],
  ["Bidang", "field"],
  ["Portofolio", "portfolioUrl"],
  ["Alasan bergabung", "motivation"],
  ["Status", "status"],
  ["Catatan internal", "adminNote"],
  ["Setuju direktori", "directoryConsent"],
  ["Setuju kontak tampil", "contactConsent"],
  ["Persetujuan privasi (UTC)", "privacyConsentAt"],
] as const;

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, message: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
  if (user.mustChangePassword) return NextResponse.json({ ok: false, message: "Ganti kata sandi Anda terlebih dahulu." }, { status: 403 });

  const filter = paramsSchema.parse(Object.fromEntries(req.nextUrl.searchParams));
  const rows = await listApplicationsForExport({ q: filter.q || undefined, status: filter.status });

  const lines = [
    COLUMNS.map(([label]) => cell(label)).join(","),
    ...rows.map((r) =>
      COLUMNS.map(([, key]) => {
        const v = r[key];
        if (key === "status") return cell(APPLICATION_STATUS_LABEL[r.status]);
        if (typeof v === "boolean") return cell(v ? "Ya" : "Tidak");
        return cell(v);
      }).join(","),
    ),
  ];
  // BOM agar Excel membaca UTF-8 dengan benar.
  const body = "﻿" + lines.join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  console.info(`[ekspor] pendaftar oleh ${user.id}: ${rows.length} baris`);

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pendaftar-prakovi-${date}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
