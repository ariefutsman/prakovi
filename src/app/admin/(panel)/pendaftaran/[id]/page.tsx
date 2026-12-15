import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, X } from "lucide-react";
import { ApplicationStatusForm, DeleteApplicationButton } from "@/components/admin/content/ApplicationControls";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUS_TONE } from "@/lib/application-status";
import { wibDateTimeFormat } from "@/lib/datetime";
import { idSchema } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { getApplicationForAdmin } from "@/server/applications/queries";

export const metadata: Metadata = { title: "Detail pendaftar" };

function Consent({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-prakovi-cyan-text" /> : <X aria-hidden className="mt-0.5 size-4 shrink-0 text-text-muted" />}
      <span>
        <span className="sr-only">{ok ? "Ya: " : "Tidak: "}</span>
        {children}
      </span>
    </li>
  );
}

export default async function ApplicationDetailPage({ params }: PageProps<"/admin/pendaftaran/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const app = await getApplicationForAdmin(id);
  if (!app) notFound();

  const rows: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${app.email}`} className="text-prakovi-navy underline">{app.email}</a>],
    ["Telepon / WhatsApp", app.phone],
    ["Kota / kabupaten", app.city],
    ["Provinsi", app.province],
    ["Bidang praktik", app.field],
    [
      "Portofolio",
      app.portfolioUrl && (
        <a key="p" href={app.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-prakovi-navy underline">
          {app.portfolioUrl}
        </a>
      ),
    ],
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <Link href="/admin/pendaftaran" className="inline-flex items-center gap-2 text-sm font-medium text-prakovi-navy hover:underline">
        <ArrowLeft aria-hidden className="size-4" />
        Semua pendaftar
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-section wrap-anywhere">{app.fullName}</h1>
        <Badge tone={APPLICATION_STATUS_TONE[app.status]}>{APPLICATION_STATUS_LABEL[app.status]}</Badge>
      </div>
      <p className="text-sm text-text-muted">Mendaftar {wibDateTimeFormat.format(app.createdAt)} WIB</p>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="font-heading text-card text-prakovi-navy">Data pendaftar</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-text-muted">{label}</dt>
                  <dd className="font-medium text-prakovi-navy">{value || <span className="text-text-muted">—</span>}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-6 text-sm text-text-muted">Alasan bergabung</h3>
            <p className="mt-1 whitespace-pre-line">{app.motivation || <span className="text-text-muted">—</span>}</p>
          </Card>

          <Card className="p-6">
            <h2 className="font-heading text-card text-prakovi-navy">Persetujuan</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <Consent ok>Kebijakan Privasi disetujui {wibDateTimeFormat.format(app.privacyConsentAt)} WIB</Consent>
              <Consent ok={app.directoryConsent}>Bersedia tampil di Direktori Anggota</Consent>
              <Consent ok={app.contactConsent}>Email & telepon boleh ditampilkan di direktori</Consent>
            </ul>
            {app.memberProfile && (
              <p className="mt-4 text-sm">
                Profil direktori sudah dibuat ({app.memberProfile.publicConsent ? "tampil" : "tidak tampil"}).{" "}
                <Link href={`/admin/direktori?q=${encodeURIComponent(app.fullName)}`} className="font-semibold text-prakovi-navy underline">
                  Kelola di Direktori
                </Link>
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 font-heading text-card text-prakovi-navy">Tindak lanjut</h2>
            <ApplicationStatusForm
              key={app.updatedAt.toISOString()}
              id={app.id}
              status={app.status}
              adminNote={app.adminNote ?? ""}
              hasProfile={!!app.memberProfile}
              directoryConsent={app.directoryConsent}
            />
          </Card>
          {user.role === "SUPER_ADMIN" && (
            <Card className="p-6">
              <h2 className="font-heading text-sm font-bold text-prakovi-navy">Hapus data</h2>
              <p className="mt-1 mb-4 text-sm text-text-muted">Gunakan untuk permintaan penghapusan dari pemilik data (UU PDP).</p>
              <DeleteApplicationButton id={app.id} name={app.fullName} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
