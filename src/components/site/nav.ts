// Tautan navigasi situs publik. Anchor "/#..." menunjuk section di beranda;
// Halaman /berita, /karya, /direktori, /daftar adalah rute tersendiri.
export const NAV_ITEMS = [
  { href: "/#tentang", label: "Tentang Kami" },
  { href: "/#program", label: "Program & Sertifikasi" },
  { href: "/direktori", label: "Direktori Anggota" },
  { href: "/berita", label: "Berita & Wawasan" },
  { href: "/#kontak", label: "Kontak" },
] as const;

/** Tujuan CTA "Gabung Anggota" / "Daftar Keanggotaan". */
export const JOIN_HREF = "/daftar";
