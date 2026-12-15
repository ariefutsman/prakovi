"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { NAV_ITEMS, JOIN_HREF } from "@/components/site/nav";

/** Navbar sticky dengan glassmorphism ringan (design system 6.1). Menu ponsel: tombol + panel, tutup dengan Esc. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-20 lg:px-8">
        <Link href="/" className="shrink-0 rounded-btn" onClick={() => setOpen(false)}>
          <Image
            src="/brand/logo-prakovi-horizontal.svg"
            alt="PRAKOVI — Perkumpulan Praktisi Komunikasi Visual Indonesia"
            width={661}
            height={214}
            priority
            className="h-10 w-auto lg:h-12"
          />
        </Link>

        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-btn px-3 py-2 text-sm font-medium text-prakovi-navy transition-colors hover:text-prakovi-magenta-text"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* Visibilitas diatur pembungkus: kelas "hidden" pada tombol kalah oleh "inline-flex" bawaannya. */}
          <div className="hidden sm:block">
            <ButtonLink href={JOIN_HREF}>Gabung Anggota</ButtonLink>
          </div>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-btn text-prakovi-navy hover:bg-border-subtle lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
            <span className="sr-only">{open ? "Tutup menu" : "Buka menu"}</span>
          </button>
        </div>
      </div>

      <nav
        id={panelId}
        aria-label="Menu utama"
        hidden={!open}
        className="border-t border-border-subtle bg-white px-4 pb-6 pt-2 sm:px-6 lg:hidden"
      >
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block border-b border-border-subtle py-3 font-heading text-base font-semibold text-prakovi-navy"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-5 sm:hidden">
          <ButtonLink href={JOIN_HREF} className="w-full" onClick={() => setOpen(false)}>
            Gabung Anggota
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
