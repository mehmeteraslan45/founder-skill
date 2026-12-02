#!/usr/bin/env bash
# Günlük veritabanı + fotoğraf yedeği (sunucuda cron ile). 30 gün saklar.
# crontab:  15 3 * * *  /opt/olyeras-ai/scripts/backup.sh >> /var/log/olyeras-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
DEST="${BACKUP_DIR:-/var/backups/olyeras-ai}"; mkdir -p "$DEST"; TS="$(date +%Y%m%d-%H%M)"
docker compose -f docker-compose.prod.yml exec -T db pg_dump -U olyeras -d olyeras_ai --format=custom > "$DEST/db-$TS.dump"
docker compose -f docker-compose.prod.yml run --rm --no-deps -v "$DEST":/backup --entrypoint sh app -c "tar czf /backup/uploads-$TS.tgz -C /data uploads"
find "$DEST" -type f -mtime +30 -delete
echo "yedek tamam: $TS"
# Geri yükleme testi (ayda bir): pg_restore -d <test_db> db-<TS>.dump
