#!/usr/bin/env bash
# Assemble the Azure Static Web Apps deploy layout.
# Adjust the api section to match this app's backend (Functions vs .NET).

set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/deploy"

rm -rf "$OUT"
mkdir -p "$OUT/app"

# --- Static front end -------------------------------------------------------
cp "$ROOT/index.html" "$OUT/app/index.html"
cp "$ROOT/styles.css" "$OUT/app/styles.css"
mkdir -p "$OUT/app/app/js"
cp "$ROOT"/app/js/*.js "$OUT/app/app/js/"
[ -f "$ROOT/staticwebapp.config.json" ] && cp "$ROOT/staticwebapp.config.json" "$OUT/app/"

# --- API (uncomment/adapt when the backend exists) ---------------------------
# mkdir -p "$OUT/api"
# cp "$ROOT/server/api/host.json" "$OUT/api/host.json"
# cp "$ROOT/server/api/package.json" "$OUT/api/package.json"
# for fn in <function-names>; do cp -r "$ROOT/server/api/$fn" "$OUT/api/$fn"; done
# cp -r "$ROOT/server/integrations" "$OUT/api/integrations"
# cp -r "$ROOT/server/db"           "$OUT/api/db"

echo "Assembled $OUT for Azure Static Web Apps."
