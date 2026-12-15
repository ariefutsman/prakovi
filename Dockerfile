# Image aplikasi PRAKOVI (Next.js). Lihat DEPLOY.md.
#
# Catatan desain: halaman publik dirender dari isi database saat `next build`, jadi build
# dijalankan saat container pertama kali start (database sudah tersedia), bukan saat
# `docker build`. Dengan begitu image tidak pernah menyimpan kata sandi database.
FROM node:24-bookworm-slim

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000

# openssl dipakai Prisma (migrasi); ca-certificates untuk koneksi TLS keluar.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN chown node:node /app
USER node

# Dependensi dulu (lapisan cache). devDependencies ikut karena build berjalan di dalam container.
# DATABASE_URL di sini hanya nilai tiruan agar `prisma generate` (postinstall) bisa membaca konfigurasi.
COPY --chown=node:node package.json package-lock.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npm ci --include=dev \
 && npm cache clean --force

COPY --chown=node:node . .

# Penanda unik per image: build Next.js diulang otomatis bila image berganti.
RUN date -u +%Y%m%d%H%M%S > .image-stamp \
 && mkdir -p uploads .next

EXPOSE 3000
ENTRYPOINT ["sh", "/app/deploy/docker-entrypoint.sh"]
