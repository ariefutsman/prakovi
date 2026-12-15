import { cacheLife, cacheTag } from "next/cache";
import { getSiteSettings } from "@/server/site/queries";
import { TAGS } from "@/lib/cache-tags";
import { isFilled, socialEntries } from "@/lib/site-content";
import { SOCIAL_LABELS } from "@/lib/validators/content";
import { absoluteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/site/JsonLd";

/** JSON-LD Organization dari Pengaturan Situs. Placeholder [ISI: ...] tidak ikut dikirim ke mesin pencari. */
export async function OrganizationJsonLd() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const s = await getSiteSettings();
  const sameAs = socialEntries(s?.socialLinks, SOCIAL_LABELS).map((e) => e.url);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: s?.siteName ?? "PRAKOVI",
    alternateName: "Perkumpulan Praktisi Komunikasi Visual Indonesia",
    url: absoluteUrl("/"),
    logo: absoluteUrl(s?.logoUrl || "/brand/logo-prakovi-vertical.svg"),
    description: isFilled(s?.seoDescription) ? s?.seoDescription : undefined,
    email: isFilled(s?.contactEmail) ? s?.contactEmail : undefined,
    telephone: isFilled(s?.contactPhone) ? s?.contactPhone : undefined,
    address: isFilled(s?.address) ? { "@type": "PostalAddress", streetAddress: s?.address, addressCountry: "ID" } : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
  return <JsonLd data={data} />;
}
