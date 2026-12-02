#!/usr/bin/env bash
# Yerel, geçici bir PostgreSQL kümesi açar; şema + test verisi + doğrulamaları çalıştırır, sonra siler.
# Ücretli servis veya internet gerektirmez.
set -euo pipefail
cd "$(dirname "$0")/.."
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
TMP="$(mktemp -d)"; PORT="${PORT:-54329}"
cleanup(){ "$PGBIN/pg_ctl" -D "$TMP/data" stop -m fast >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
RUNAS=""; [ "$(id -u)" = 0 ] && { chown -R postgres "$TMP" 2>/dev/null || true; RUNAS="runuser -u postgres --"; }
$RUNAS "$PGBIN/initdb" -D "$TMP/data" -A trust -U olyeras >/dev/null
$RUNAS "$PGBIN/pg_ctl" -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start >/dev/null
P="psql -h $TMP -p $PORT -U olyeras -d postgres -q -v ON_ERROR_STOP=1"
$P -f db/schema.sql
$P -f db/seed_test.sql
$P -f db/test_assertions.sql
echo "OK: şema, izlenebilirlik görünümleri ve kısıtlar doğrulandı."
