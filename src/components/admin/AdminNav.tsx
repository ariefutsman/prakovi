"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileText,
  Handshake,
  HelpCircle,
  Images,
  Inbox,
  Contact,
  Info,
  LayoutDashboard,
  Library,
  Settings,
  UserCheck,
  Users,
  UsersRound,
  Award,
  Palette,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import { cn } from "@/lib/cn";

type NavItem = { href: string; label: string; icon: LucideIcon; ready: boolean; role?: Role };

// `ready: false` = modul dikerjakan di fase berikutnya (ditampilkan nonaktif).
const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { href: "/admin/pengaturan", label: "Pengaturan Situs", icon: Settings, ready: true },
  { href: "/admin/statistik", label: "Statistik", icon: BarChart3, ready: true },
  { href: "/admin/tentang", label: "Tentang", icon: Info, ready: true },
  { href: "/admin/program", label: "Program & Sertifikasi", icon: Award, ready: true },
  { href: "/admin/karya", label: "Galeri Karya", icon: Images, ready: true },
  { href: "/admin/berita", label: "Berita & Kegiatan", icon: FileText, ready: true },
  { href: "/admin/pengurus", label: "Pengurus", icon: UsersRound, ready: true },
  { href: "/admin/mitra", label: "Mitra", icon: Handshake, ready: true },
  { href: "/admin/faq", label: "FAQ", icon: HelpCircle, ready: true },
  { href: "/admin/pendaftaran", label: "Pendaftaran Anggota", icon: UserCheck, ready: true },
  { href: "/admin/direktori", label: "Direktori Anggota", icon: Contact, ready: true },
  { href: "/admin/pesan", label: "Pesan Kontak", icon: Inbox, ready: true },
  { href: "/admin/media", label: "Media Library", icon: Library, ready: true },
  { href: "/admin/pengguna", label: "Pengguna Admin", icon: Users, ready: true, role: "SUPER_ADMIN" },
  { href: "/admin/komponen", label: "Panduan UI", icon: Palette, ready: true },
];

/** badges: jumlah item yang perlu ditindaklanjuti per menu (mis. pendaftar baru, pesan belum dibaca). */
export function AdminNav({ role, badges = {} }: { role: Role; badges?: Record<string, { count: number; label: string }> }) {
  const pathname = usePathname();
  const items = NAV.filter((item) => !item.role || item.role === role);

  return (
    <nav aria-label="Menu admin">
      {/* relative: elemen absolut di dalam menu (teks sr-only badge) ikut terpotong scroll, tidak melebarkan halaman. */}
      <ul className="relative flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {items.map(({ href, label, icon: Icon, ready }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          const base = "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-btn px-3 py-2 text-sm font-medium";
          if (!ready) {
            return (
              <li key={href}>
                <span className={cn(base, "cursor-not-allowed text-white/60")} title="Segera hadir" aria-disabled="true">
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {label}
                </span>
              </li>
            );
          }
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  base,
                  "transition-colors duration-200 focus-visible:outline-prakovi-gold",
                  active ? "bg-white/10 text-white" : "text-white/85 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-prakovi-gold")} />
                {label}
                {!!badges[href]?.count && (
                  <span className="ml-auto rounded-full bg-prakovi-gold px-2 py-0.5 text-xs font-bold text-prakovi-navy">
                    {badges[href].count}
                    <span className="sr-only"> {badges[href].label}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
