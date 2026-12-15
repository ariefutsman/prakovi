import type { Metadata } from "next";
import { Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-url";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Metadata default; nantinya diisi dari Pengaturan Situs (database) lewat generateMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PRAKOVI — Perkumpulan Praktisi Komunikasi Visual Indonesia",
    template: "%s | PRAKOVI",
  },
  description:
    "Perkumpulan Praktisi Komunikasi Visual Indonesia (PRAKOVI) — asosiasi profesi bagi praktisi desain komunikasi visual, kreatif, dan industri visual.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PRAKOVI",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "PRAKOVI" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${montserrat.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-prakovi-canvas text-text-body">{children}</body>
    </html>
  );
}
