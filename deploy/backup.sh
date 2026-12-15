#!/usr/bin/env bash
# Backup database + file unggahan PRAKOVI. Jalankan dari mana saja; contoh cron harian di DEPLOY.md.
#   BACKUP_DIR  folder tujuan (default /var/backups/prakovi)
#   KEEP_DAYS   lama penyimpanan backup lokal dalam hari (default 14)
set -euo pipefail
cd "$(dirname "$0")/.."

BACKUP_DIR="${BACKUP_DIR:-/var/backups/prakovi}"
KEEP_DAYS="${KEEP_DAYS:-14}"
TS="$(date +%Y%m%d-%H%M%S)"
umask 077 # backup berisi data pribadi (UU PDP): hanya bisa dibaca pemilik
mkdir -p "$BACKUP_DIR"

echo "[backup] Database..."
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner' \
  > "$BACKUP_DIR/db-$TS.dump.part"
mv "$BACKUP_DIR/db-$TS.dump.part" "$BACKUP_DIR/db-$TS.dump"

echo "[backup] File unggahan..."
docker compose exec -T app tar -C /app/uploads -czf - . > "$BACKUP_DIR/uploads-$TS.tar.gz.part"
mv "$BACKUP_DIR/uploads-$TS.tar.gz.part" "$BACKUP_DIR/uploads-$TS.tar.gz"

# Hapus backup lama.
find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime +"$KEEP_DAYS" -delete

echo "[backup] Selesai: $BACKUP_DIR/db-$TS.dump dan uploads-$TS.tar.gz"
