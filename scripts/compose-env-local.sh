#!/usr/bin/env bash
# Compose sales-cms .env.local from GrowMedica Woo/WP sources.
set -euo pipefail

ROOT="/Users/erikbabcan/Downloads/sales-cms-growmedica-0-youh4ck3dme-06ca1689"
OUT="$ROOT/.env.local"
GM="/tmp/gm-dev-pull/.env.development"
NX="/Users/erikbabcan/Downloads/growmedica-nexus/.env.vercel.pulled"

get_val() {
  local key="$1" file="$2"
  [[ -f "$file" ]] || return 1
  local line
  line=$(grep -E "^${key}=" "$file" | tail -1 || true)
  [[ -n "$line" ]] || return 1
  printf '%s' "${line#*=}" | sed 's/^"//;s/"$//'
}

pick() {
  local key="$1"
  local v=""
  for f in "$GM" "$NX"; do
    v=$(get_val "$key" "$f" 2>/dev/null || true)
    if [[ -n "${v:-}" && "$v" != "xxx" && "$v" != "ck_xxx" ]]; then
      printf '%s' "$v"
      return 0
    fi
  done
  return 1
}

AUTH_SECRET=$(openssl rand -base64 32 | tr -d '\n')
ADMIN_PASSWORD=$(openssl rand -base64 18 | tr -d '\n=/+' | head -c 24)
ADMIN_EMAILS=$(pick ADMIN_EMAILS || echo "admin@growmedica.sk")
MISTRAL_API_KEY=$(pick MISTRAL_API_KEY || echo "")
MISTRAL_MODEL=$(pick MISTRAL_MODEL || echo "mistral-large-latest")
WOO_STORE_URL=$(pick WOO_STORE_URL || pick WORDPRESS_BASE_URL || echo "")
WOO_CONSUMER_KEY=$(pick WOO_CONSUMER_KEY || echo "")
WOO_CONSUMER_SECRET=$(pick WOO_CONSUMER_SECRET || echo "")
WORDPRESS_BASE_URL=$(pick WORDPRESS_BASE_URL || echo "")
WORDPRESS_APP_USER=$(pick WORDPRESS_APP_USER || echo "")
WORDPRESS_APP_PASSWORD=$(pick WORDPRESS_APP_PASSWORD || echo "")

SITE_URL="https://sales-crm-design-h4ck3d.vercel.app"
ANCESTORS="https://growmedica.sk https://*.growmedica.sk https://www.growmedica.cz https://growmedicanextjs.vercel.app https://sales-crm-design-h4ck3d.vercel.app http://localhost:5555 http://127.0.0.1:5555"

umask 077
cat > "$OUT" <<EOF
# Generated $(date -u +%Y-%m-%dT%H:%M:%SZ) — do not commit

AUTH_SECRET=${AUTH_SECRET}
ADMIN_EMAILS=${ADMIN_EMAILS}
ADMIN_PASSWORD=${ADMIN_PASSWORD}

NEXT_PUBLIC_SITE_URL=${SITE_URL}
ALLOWED_FRAME_ANCESTORS=${ANCESTORS}

WOO_STORE_URL=${WOO_STORE_URL}
WOO_CONSUMER_KEY=${WOO_CONSUMER_KEY}
WOO_CONSUMER_SECRET=${WOO_CONSUMER_SECRET}

WORDPRESS_BASE_URL=${WORDPRESS_BASE_URL}
WORDPRESS_APP_USER=${WORDPRESS_APP_USER}
WORDPRESS_APP_PASSWORD=${WORDPRESS_APP_PASSWORD}

MISTRAL_API_KEY=${MISTRAL_API_KEY}
MISTRAL_MODEL=${MISTRAL_MODEL}
EOF

echo "Wrote $OUT"
grep -E '^[A-Z_]+=' "$OUT" | while IFS= read -r line; do
  k="${line%%=*}"
  v="${line#*=}"
  if [[ -n "$v" ]]; then echo "  OK  $k"; else echo "  MISSING  $k"; fi
done
