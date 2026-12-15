import type { Metadata } from "next";
import { SitePageHeader } from "@/components/site/PageHeader";
import { ApplicationForm } from "@/components/site/forms/ApplicationForm";

export const metadata: Metadata = {
  title: "Daftar Keanggotaan",
  description: "Formulir pendaftaran anggota Perkumpulan Praktisi Komunikasi Visual Indonesia (PRAKOVI).",
  alternates: { canonical: "/daftar" },
};

export default function JoinPage() {
  return (
    <>
      <SitePageHeader
        eyebrow="Gabung Anggota"
        title="Daftar keanggotaan PRAKOVI"
        intro="Isi data berikut untuk mendaftar. Pengurus akan meninjau setiap pendaftaran dan menghubungi Anda melalui email."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <ApplicationForm />
      </div>
    </>
  );
}
