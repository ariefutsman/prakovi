import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteSettings } from "@/server/site/queries";
import { TAGS } from "@/lib/cache-tags";
import { NAV_ITEMS } from "@/components/site/nav";
import { isFilled, socialEntries } from "@/lib/site-content";
import { SOCIAL_LABELS } from "@/lib/validators/content";

/**
 * Footer latar #0D1526. Logo memakai versi on-dark (ikon di plat putih), bukan filter monokrom (CLAUDE.md 4.1).
 * Media sosial ditampilkan sebagai teks, tanpa logo platform pihak lain.
 */
export async function SiteFooter() {
  // Di-cache utuh (termasuk tahun hak cipta) agar halaman tetap bisa dirender statis.
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const settings = await getSiteSettings();
  const socials = socialEntries(settings?.socialLinks, SOCIAL_LABELS);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-prakovi-navy-deep text-white/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <Image
            src="/brand/logo-prakovi-horizontal-on-dark.svg"
            alt="PRAKOVI"
            width={661}
            height={214}
            className="h-12 w-auto"
          />
          {settings?.tagline && <p className="mt-5 max-w-sm text-sm leading-relaxed">{settings.tagline}</p>}
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-prakovi-gold">Tautan cepat</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 lg:col-span-4">
          <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-prakovi-gold">Sekretariat</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings?.address && (
              <li className="flex gap-3">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-prakovi-cyan" />
                <span className="whitespace-pre-line">{settings.address}</span>
              </li>
            )}
            {settings?.contactEmail && (
              <li className="flex gap-3">
                <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-prakovi-cyan" />
                <a href={`mailto:${settings.contactEmail}`} className="break-all hover:text-white hover:underline">
                  {settings.contactEmail}
                </a>
              </li>
            )}
            {settings?.contactPhone && (
              <li className="flex gap-3">
                <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-prakovi-cyan" />
                {isFilled(settings.contactPhone) ? (
                  <a href={`tel:${settings.contactPhone.replace(/[^\d+]/g, "")}`} className="hover:text-white hover:underline">
                    {settings.contactPhone}
                  </a>
                ) : (
                  <span>{settings.contactPhone}</span>
                )}
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Media sosial">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-white hover:text-prakovi-gold"
                  >
                    {s.label}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                    <span className="sr-only">(membuka tab baru)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/70 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {settings?.siteName ?? "PRAKOVI"}. Seluruh hak dilindungi.
          </p>
          <Link href="/kebijakan-privasi" className="hover:text-white hover:underline">
            Kebijakan Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
