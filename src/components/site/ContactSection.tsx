import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ContactForm } from "@/components/site/forms/ContactForm";
import { JOIN_HREF } from "@/components/site/nav";
import { isFilled } from "@/lib/site-content";

type ContactProps = {
  address: string | null | undefined;
  email: string | null | undefined;
  phone: string | null | undefined;
};

/** Kontak & Pendaftaran: info sekretariat (Pengaturan Situs) + formulir pesan (tersimpan ke database). */
export function ContactSection({ address, email, phone }: ContactProps) {
  const items = [
    address && { icon: MapPin, label: "Alamat sekretariat", value: address, href: null },
    email && { icon: Mail, label: "Email", value: email, href: `mailto:${email}` },
    phone && { icon: Phone, label: "Telepon / WhatsApp", value: phone, href: isFilled(phone) ? `tel:${phone.replace(/[^\d+]/g, "")}` : null },
  ].filter((x): x is { icon: typeof MapPin; label: string; value: string; href: string | null } => !!x);

  return (
    <section id="kontak" aria-labelledby="kontak-title" className="scroll-mt-24 border-t border-border-subtle bg-white py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <SectionHeading
            id="kontak-title"
            eyebrow="Kontak & Pendaftaran"
            title="Mari terhubung"
            intro="Punya pertanyaan seputar keanggotaan, program, atau kerja sama? Kirim pesan atau hubungi sekretariat PRAKOVI."
          />
          {items.length > 0 && (
            <ul className="mt-8 space-y-5">
              {items.map((item) => (
                <li key={item.label} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center border border-prakovi-navy bg-white">
                    <item.icon aria-hidden className="size-5 text-prakovi-cyan-text" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-muted">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="break-words font-heading font-bold text-prakovi-navy hover:text-prakovi-magenta-text">
                        {item.value}
                      </a>
                    ) : (
                      <p className="whitespace-pre-line font-heading font-bold text-prakovi-navy">{item.value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 rounded-card bg-prakovi-navy p-6 text-white">
            <p className="font-heading text-lg font-bold">Ingin menjadi anggota?</p>
            <p className="mt-1 text-sm text-white/80">Isi formulir pendaftaran daring; pengurus akan meninjau pendaftaran Anda.</p>
            <Link
              href={JOIN_HREF}
              className="mt-4 inline-flex items-center gap-2 font-heading text-sm font-semibold text-prakovi-gold hover:underline focus-visible:outline-white"
            >
              Daftar keanggotaan
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-7">
          <h3 className="sr-only">Formulir kontak</h3>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
