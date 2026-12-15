import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { SiteSettingsForm } from "@/components/admin/content/SiteSettingsForm";
import { Alert } from "@/components/ui/Alert";
import type { SocialKey } from "@/lib/validators/content";
import { requireUser } from "@/server/auth/session";
import { getSiteSettingForAdmin } from "@/server/settings/queries";

export const metadata: Metadata = { title: "Pengaturan Situs" };

export default async function SettingsPage() {
  await requireUser();
  const s = await getSiteSettingForAdmin();
  const social = (s?.socialLinks ?? {}) as Partial<Record<SocialKey, string>>;
  const hasPlaceholder = s && Object.values(s).some((v) => typeof v === "string" && v.startsWith("[ISI:"));

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader title="Pengaturan situs" description="Teks dan kontak yang tampil di seluruh situs publik." />
      {hasPlaceholder && (
        <Alert tone="info">
          Beberapa isian masih berupa placeholder <code>[ISI: …]</code>. Ganti dengan data resmi atau kosongkan.
        </Alert>
      )}
      <SiteSettingsForm
        initial={{
          siteName: s?.siteName ?? "PRAKOVI",
          tagline: s?.tagline ?? "",
          heroEyebrow: s?.heroEyebrow ?? "",
          heroHeadline: s?.heroHeadline ?? "",
          heroSubheadline: s?.heroSubheadline ?? "",
          contactEmail: s?.contactEmail ?? "",
          contactPhone: s?.contactPhone ?? "",
          address: s?.address ?? "",
          socialLinks: {
            instagram: social.instagram ?? "",
            linkedin: social.linkedin ?? "",
            youtube: social.youtube ?? "",
            facebook: social.facebook ?? "",
            tiktok: social.tiktok ?? "",
            x: social.x ?? "",
          },
          seoTitle: s?.seoTitle ?? "",
          seoDescription: s?.seoDescription ?? "",
          logoUrl: s?.logoUrl ?? "",
          ogImageUrl: s?.ogImageUrl ?? "",
        }}
      />
    </div>
  );
}
