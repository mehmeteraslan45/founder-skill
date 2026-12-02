#!/usr/bin/env bash
# Geçici DB + üretim derlemesi + tarayıcı E2E. Gerçek veri ve dış servis kullanmaz.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/pg-temp.sh
PORT=3100; APP_PID=""
cleanup(){ [ -n "$APP_PID" ] && kill "$APP_PID" 2>/dev/null || true; oai_pg_stop; }
trap cleanup EXIT
export APP_ENV=test
node scripts/migrate.mjs
[ -d .next ] || npx next build >/dev/null
./node_modules/.bin/next start -p $PORT >/tmp/oai-next.log 2>&1 & APP_PID=$!
for i in $(seq 1 60); do curl -sf "http://127.0.0.1:$PORT/api/health" >/dev/null && break; sleep 1; done
BASE_URL="http://127.0.0.1:$PORT" NODE_PATH="$(npm root -g)" node scripts/e2e.mjs
