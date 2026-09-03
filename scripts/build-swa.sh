#!/usr/bin/env bash
# Assemble the Azure Static Web Apps deploy layout.
# This app is a static shell — no API is assembled here. See docs/architecture.md.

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

# --- Per-client config ------------------------------------------------------
mkdir -p "$OUT/app/config"
cp "$ROOT/config/client.json" "$OUT/app/config/client.json"

# --- Platform auth package --------------------------------------------------
# Uncomment at B4, once @toolshed-ai/auth@1 is published. This copy step is what
# makes a merged Dependabot fix actually reach production (R18) — the deployed
# vendor/ file only changes when this runs.
#
# mkdir -p "$OUT/app/vendor"
# cp "$ROOT/node_modules/@toolshed-ai/auth/dist/toolshed-auth.js" "$OUT/app/vendor/"

# --- No API here ------------------------------------------------------------
# This app has NO backend of its own. Data goes through the shared platform API
# at /v1/app/<slug>/. If you are about to add an $OUT/api section, that work
# belongs in platform-api instead. See docs/architecture.md.

echo "Assembled $OUT for Azure Static Web Apps."
