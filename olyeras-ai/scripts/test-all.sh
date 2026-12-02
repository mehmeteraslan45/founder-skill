#!/usr/bin/env bash
# Tam yerel test: geçici DB -> göç -> tip kontrolü -> birim + entegrasyon testleri. Gerçek veri/ücretli servis kullanmaz.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/pg-temp.sh
trap oai_pg_stop EXIT
export APP_ENV=test
node scripts/migrate.mjs
npx tsc --noEmit
npx vitest run
