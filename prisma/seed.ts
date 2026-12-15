// Data awal PRAKOVI. Hanya memakai fakta yang sudah dikonfirmasi pemilik (CLAUDE.md Bagian 8);
// data lain diisi placeholder [ISI: ...] dan dicatat di TODO-KONTEN.md.
import { existsSync } from "node:fs";
import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

if (existsSync(".env")) process.loadEnvFile(".env");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Super admin pertama dari env; wajib ganti kata sandi saat login pertama.
// Hanya dibuat jika email tersebut belum terdaftar (seed aman dijalankan ulang).
async function seedSuperAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "";
  if (!email || password.length < 12) {
    console.warn("Lewati super admin: isi SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD (min. 12 karakter) di .env.");
    return;
  }
  if (await prisma.user.findUnique({ where: { email } })) return;
  await prisma.user.create({
    data: {
      email,
      name: "Super Admin",
      role: "SUPER_ADMIN",
      mustChangePassword: true,
      // Parameter sama dengan src/lib/password.ts
      passwordHash: await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 }),
    },
  });
  console.log(`Super admin dibuat: ${email}`);
}

async function main() {
  await seedSuperAdmin();

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "PRAKOVI",
      tagline: "Perkumpulan Praktisi Komunikasi Visual Indonesia",
      heroEyebrow: "Perkumpulan Praktisi Komunikasi Visual Indonesia",
      heroHeadline: "Wadah Kolaborasi & Standarisasi Praktisi Visual Indonesia.",
      heroSubheadline: "[ISI: deskripsi singkat peran PRAKOVI]",
      // Email dibiarkan kosong (bukan placeholder) karena kolom ini divalidasi sebagai email.
      // Isi lewat admin; lihat TODO-KONTEN.md.
      contactPhone: "[ISI: telepon/WhatsApp]",
      address: "[ISI: alamat sekretariat]",
      seoTitle: "PRAKOVI — Perkumpulan Praktisi Komunikasi Visual Indonesia",
      seoDescription:
        "Asosiasi profesi bagi praktisi desain komunikasi visual, kreatif, dan industri visual Indonesia.",
    },
  });

  await prisma.aboutContent.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      history: "[ISI: sejarah singkat PRAKOVI]",
      vision: "[ISI: visi]",
      mission: "[ISI: misi]",
    },
  });

  // Tabel berikut di-seed hanya jika masih kosong agar tidak menimpa isian admin.
  if ((await prisma.stat.count()) === 0) {
    await prisma.stat.createMany({
      data: [
        { value: "1.500+", label: "Anggota Terdaftar", order: 1 },
        { value: "34", label: "Provinsi Jangkauan", order: 2 },
        { value: "50+", label: "Mitra Industri & Kampus", order: 3 },
        { value: "BNSP", label: "Sertifikasi Kompetensi", order: 4 },
      ],
    });
  }

  if ((await prisma.pillar.count()) === 0) {
    await prisma.pillar.createMany({
      data: [
        { title: "Advokasi & Perlindungan Profesi", accent: "MAGENTA", icon: "shield", order: 1 },
        { title: "Peningkatan Kompetensi & Sertifikasi", accent: "CYAN", icon: "badge", order: 2 },
        { title: "Jejaring & Kolaborasi Industri", accent: "GOLD", icon: "network", order: 3 },
      ],
    });
  }

  if ((await prisma.program.count()) === 0) {
    await prisma.program.createMany({
      data: [
        { title: "Uji Kompetensi & Sertifikasi Praktisi DKV", accent: "CYAN", status: "PUBLISHED", order: 1 },
        { title: "PRAKOVI Design Conference & Exhibition", accent: "MAGENTA", status: "PUBLISHED", order: 2 },
        { title: "Klinik HAKI & Konsultasi Standar Tarif Desain", accent: "GOLD", status: "PUBLISHED", order: 3 },
      ],
    });
  }

  console.log("Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
