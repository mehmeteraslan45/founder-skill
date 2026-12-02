#!/usr/bin/env bash
# Geçici yerel PostgreSQL başlatır ve DATABASE_URL'i yazdırır. Kullanım: source scripts/pg-temp.sh
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
export OAI_PGTMP="$(mktemp -d)"; export OAI_PGPORT="${OAI_PGPORT:-54331}"
RUNAS=""; if [ "$(id -u)" = 0 ]; then chown -R postgres "$OAI_PGTMP"; RUNAS="runuser -u postgres --"; fi
$RUNAS "$PGBIN/initdb" -D "$OAI_PGTMP/data" -A trust -U olyeras >/dev/null
$RUNAS "$PGBIN/pg_ctl" -D "$OAI_PGTMP/data" -o "-p $OAI_PGPORT -c listen_addresses=127.0.0.1" -l "$OAI_PGTMP/log" start >/dev/null
"$PGBIN/createdb" -h 127.0.0.1 -p "$OAI_PGPORT" -U olyeras olyeras_ai_test
export DATABASE_URL="postgres://olyeras@127.0.0.1:$OAI_PGPORT/olyeras_ai_test"
oai_pg_stop(){ $RUNAS "$PGBIN/pg_ctl" -D "$OAI_PGTMP/data" stop -m fast >/dev/null 2>&1; rm -rf "$OAI_PGTMP"; }
