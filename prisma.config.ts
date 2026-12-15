import { existsSync } from "node:fs";
import { defineConfig, env } from "prisma/config";

// Prisma 7 tidak lagi memuat .env otomatis.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // CLI Prisma (migrasi) memakai koneksi langsung bila tersedia: Neon/Vercel menyediakan
    // DATABASE_URL (lewat pooler, untuk aplikasi) dan DATABASE_URL_UNPOOLED (langsung).
    url: process.env.DATABASE_URL_UNPOOLED || env("DATABASE_URL"),
  },
});
