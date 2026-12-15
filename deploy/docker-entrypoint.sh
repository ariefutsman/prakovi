#!/bin/sh
# Urutan start container aplikasi:
#   1. migrasi database (aman diulang; hanya menjalankan migrasi yang belum ada),
#   2. build Next.js bila belum ada atau image/domain berubah,
#   3. jalankan server.
set -eu
cd "$(dirname "$0")/.." # = /app di dalam container

echo "[prakovi] Migrasi database..."
node node_modules/prisma/build/index.js migrate deploy

STAMP="$(cat .image-stamp)|${NEXT_PUBLIC_SITE_URL:-}"
if [ ! -f .next/BUILD_ID ] || [ "$(cat .next/.prakovi-stamp 2>/dev/null || true)" != "$STAMP" ]; then
  echo "[prakovi] Build aplikasi (biasanya 1-3 menit)..."
  # Mulai dari bersih: cache halaman dari build lama tidak boleh ikut tersaji.
  rm -rf .next
  node node_modules/next/dist/bin/next build
  printf '%s' "$STAMP" > .next/.prakovi-stamp
else
  echo "[prakovi] Build sudah ada, dilewati."
fi

echo "[prakovi] Server berjalan di port ${PORT:-3000}."
exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
