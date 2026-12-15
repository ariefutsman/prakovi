import type { Metadata } from "next";
import { Award, Megaphone, Network } from "lucide-react";
import { UiPlayground } from "@/components/admin/UiPlayground";
import { Alert } from "@/components/ui/Alert";
import { AnchorFrame } from "@/components/ui/AnchorFrame";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, type Accent } from "@/components/ui/Card";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Panduan UI" };

const TONES: BadgeTone[] = ["magenta", "cyan", "gold", "navy", "neutral"];

// Contoh visual saja (bukan konten situs) — teks deskripsi pilar di situs diisi lewat admin.
const PILLARS: Array<{ title: string; accent: Accent; icon: typeof Award; iconColor: string }> = [
  { title: "Advokasi & Perlindungan Profesi", accent: "magenta", icon: Megaphone, iconColor: "text-prakovi-magenta" },
  { title: "Peningkatan Kompetensi & Sertifikasi", accent: "cyan", icon: Award, iconColor: "text-prakovi-cyan" },
  { title: "Jejaring & Kolaborasi Industri", accent: "gold", icon: Network, iconColor: "text-prakovi-gold" },
];

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-border-subtle pt-8">
      <div>
        <h2 className="text-card">{title}</h2>
        {note && <p className="mt-1 text-sm text-text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function UiGuidePage() {
  await requireUser();

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-section">Panduan UI</h1>
        <p className="mt-1 text-text-muted">
          Komponen dasar sesuai <code>docs/design-system.md</code>, termasuk koreksi kontras CLAUDE.md 4.3.
        </p>
      </div>

      <Section title="Tipografi" note="Montserrat untuk judul, Plus Jakarta Sans untuk isi.">
        <div className="space-y-3">
          <p className="text-eyebrow uppercase text-prakovi-cyan-text">Eyebrow · cyan-text</p>
          <p className="text-eyebrow uppercase text-prakovi-magenta-text">Eyebrow · magenta-text</p>
          <p className="font-heading text-section font-extrabold text-prakovi-navy sm:text-hero">Hero 48px / 800</p>
          <p className="font-heading text-section text-prakovi-navy">Judul section 36px / 700</p>
          <p className="font-heading text-card text-prakovi-navy">Judul kartu 20px / 700</p>
          <p className="max-w-prose">
            Teks isi 16px / 1.6 dengan warna text-body. Paragraf panjang dibatasi lebarnya agar nyaman dibaca di layar
            lebar.
          </p>
          <p className="text-sm text-text-muted">Teks keterangan · text-muted</p>
        </div>
      </Section>

      <Section title="Tombol" note="Hover primer ke magenta-text (#C62A37) agar teks putih 14px tetap terbaca.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Gabung Anggota</Button>
          <Button variant="secondary">Pelajari Profil</Button>
          <Button variant="danger">Hapus</Button>
          <Button variant="ghost">Batal</Button>
          <Button disabled>Nonaktif</Button>
          <Button size="sm">Kecil</Button>
          <Button size="lg">Besar</Button>
          <ButtonLink href="/admin" variant="secondary" size="sm">
            Tautan (ButtonLink)
          </ButtonLink>
        </div>
        <div className="flex flex-wrap gap-3 rounded-card bg-prakovi-navy p-6">
          <Button variant="inverse">Inverse di latar navy</Button>
        </div>
      </Section>

      <Section title="Badge" note="Latar solid memakai varian gelap agar teks putih kecil lolos WCAG AA.">
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Badge key={t} tone={t}>
              {t}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Badge key={t} tone={t} variant="soft">
              {t} soft
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Kartu" note="Arahkan kursor atau fokus keyboard ke kartu untuk melihat aksen garis atas 4px.">
        <ul className="grid gap-4 md:grid-cols-3">
          {PILLARS.map(({ title, accent, icon: Icon, iconColor }) => (
            <Card key={title} as="li" accent={accent} className="p-6">
              <Icon aria-hidden className={`size-8 ${iconColor}`} />
              <h3 className="mt-4 text-card">
                <a href="#kartu" className="after:absolute after:inset-0 focus-visible:outline-none">
                  {title}
                </a>
              </h3>
              <p className="mt-2 text-sm text-text-muted">[Deskripsi pilar diisi lewat admin]</p>
            </Card>
          ))}
        </ul>
      </Section>

      <Section title="Vector Anchor Frame" note="Bounding box 1px dengan node 8×8px di keempat sudut.">
        <div className="grid gap-8 md:grid-cols-2">
          <AnchorFrame inset="md">
            {/* Ilustrasi geometris buatan sendiri sebagai placeholder foto. */}
            <div className="relative aspect-[4/3] overflow-hidden bg-prakovi-canvas">
              <div className="absolute -left-6 top-6 size-32 rotate-12 bg-prakovi-magenta" />
              <div className="absolute right-8 top-10 size-24 rounded-full bg-prakovi-cyan" />
              <div className="absolute bottom-6 left-1/3 h-16 w-40 -rotate-6 bg-prakovi-gold" />
              <svg aria-hidden viewBox="0 0 400 300" className="absolute inset-0 size-full" fill="none">
                <path d="M20 260 C 120 120, 260 300, 380 60" stroke="#14213D" strokeWidth="1.5" />
                <rect x="16" y="256" width="8" height="8" fill="#fff" stroke="#14213D" />
                <rect x="376" y="56" width="8" height="8" fill="#fff" stroke="#14213D" />
              </svg>
            </div>
          </AnchorFrame>
          <div className="rounded-card bg-prakovi-navy p-8">
            <AnchorFrame tone="white" inset="md">
              <p className="font-heading text-card text-white">Varian putih untuk latar navy</p>
            </AnchorFrame>
          </div>
        </div>
      </Section>

      <Section title="Alert">
        <div className="space-y-2">
          <Alert tone="success">Perubahan berhasil disimpan.</Alert>
          <Alert tone="error">Email atau kata sandi salah.</Alert>
          <Alert tone="info">Data ini belum diisi.</Alert>
        </div>
      </Section>

      <Section title="Form, modal, konfirmasi & toast">
        <UiPlayground />
      </Section>
    </div>
  );
}
