#!/usr/bin/env bash
# Pulihkan database (dan opsional file unggahan) dari backup.
#   deploy/restore.sh /var/backups/prakovi/db-YYYYMMDD-HHMMSS.dump [/var/backups/prakovi/uploads-....tar.gz]
# PERHATIAN: isi database saat ini akan DIGANTI dengan isi backup.
set -euo pipefail
cd "$(dirname "$0")/.."

DB_DUMP="${1:?Pakai: deploy/restore.sh <file db-*.dump> [file uploads-*.tar.gz]}"
UPLOADS_TAR="${2:-}"
[ -f "$DB_DUMP" ] || { echo "File tidak ditemukan: $DB_DUMP"; exit 1; }
[ -z "$UPLOADS_TAR" ] || [ -f "$UPLOADS_TAR" ] || { echo "File tidak ditemukan: $UPLOADS_TAR"; exit 1; }

echo "Database saat ini akan diganti dengan isi: $DB_DUMP"
[ -n "$UPLOADS_TAR" ] && echo "File unggahan akan ditimpa dengan isi: $UPLOADS_TAR"
read -r -p "Ketik PULIHKAN untuk melanjutkan: " answer
[ "$answer" = "PULIHKAN" ] || { echo "Dibatalkan."; exit 1; }

echo "[restore] Menghentikan aplikasi..."
docker compose stop app

echo "[restore] Database..."
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner --single-transaction' < "$DB_DUMP"

if [ -n "$UPLOADS_TAR" ]; then
  echo "[restore] File unggahan..."
  # Container sementara dengan volume uploads; aplikasi sedang berhenti.
  docker compose run --rm --no-deps -T --entrypoint sh app -c 'find /app/uploads -mindepth 1 -delete && tar -C /app/uploads -xzf -' < "$UPLOADS_TAR"
fi

# Container dibuat ulang agar halaman publik di-build ulang dari data hasil restore
# (situs tampil kembali setelah build selesai, biasanya 1-3 menit).
echo "[restore] Menjalankan aplikasi (build ulang)..."
docker compose up -d --force-recreate app
echo "[restore] Selesai. Pantau dengan: docker compose logs -f app"
