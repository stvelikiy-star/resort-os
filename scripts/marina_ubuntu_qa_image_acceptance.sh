#!/usr/bin/env bash
# Temporary acceptance against a copy of the existing synthetic QA database.
# No published ports, live DB writes, production container or DNS changes.
set -euo pipefail
umask 077
if [[ $# != 6 || ! ${1:-} =~ ^[0-9a-f]{40}$ ]]; then
  echo "Usage: $0 SOURCE_SHA API_DIGEST ADMIN_DIGEST STAFF_DIGEST GUEST_WEB_DIGEST MIGRATE_DIGEST" >&2
  exit 64
fi
sha=$1
shift
declare -A images
components=(api admin staff guest-web migrate)
for component in "${components[@]}"; do
  digest=$1
  shift
  [[ $digest =~ ^sha256:[0-9a-f]{64}$ ]] || { echo "Invalid $component digest" >&2; exit 64; }
  images[$component]="ghcr.io/stvelikiy-star/resort-os/marina-${component}@${digest}"
done
src=marina-final-a8830db-postgres-1
src_db=marina_final_a8830db
source_api=marina-batch-qa-api
[[ $(docker inspect -f '{{.State.Running}}' "$source_api") == true ]]
[[ $(docker inspect -f '{{.State.Health.Status}}' "$src") == healthy ]]
[[ $(docker inspect -f '{{range $n,$v := .NetworkSettings.Networks}}{{$n}}{{end}}' "$src") == marina-final-a8830db_isolated ]]
# Require already pulled immutable artifacts; this script does not log in or pull.
for component in "${components[@]}"; do
  image=${images[$component]}
  [[ $(docker image inspect --format '{{.Architecture}}' "$image") == amd64 ]]
  [[ $(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$image") == "$sha" ]]
done
docker image inspect postgres:16.15-alpine >/dev/null
prefix=marina-image-acceptance-$(date +%s)-$$
network="$prefix-net"
scratch=$(mktemp -d /tmp/marina-image-acceptance.XXXXXXXX)
cleanup() {
  for role in guest-web staff admin api migrate db; do
    docker rm -f "$prefix-$role" >/dev/null 2>&1 || true
  done
  docker network rm "$network" >/dev/null 2>&1 || true
  rm -rf -- "$scratch"
}
trap cleanup EXIT
docker network create --internal "$network" >/dev/null
pw=$(openssl rand -hex 24)
dburl="postgresql://postgres:$pw@db:5432/acceptance?schema=public"
docker run --pull=never --rm -d --name "$prefix-db" --network "$network" --network-alias db \
  --memory 768m --cpus 1 -e POSTGRES_PASSWORD="$pw" -e POSTGRES_DB=acceptance postgres:16.15-alpine >/dev/null
for i in $(seq 1 60); do
  docker exec "$prefix-db" pg_isready -h 127.0.0.1 -U postgres -d acceptance >/dev/null 2>&1 && break
  sleep 1
done
docker exec "$prefix-db" pg_isready -h 127.0.0.1 -U postgres -d acceptance
docker exec "$src" sh -c 'pg_dump -U "$POSTGRES_USER" -d "$1" --no-owner --no-acl -Fc' sh "$src_db" \
  | docker exec -i "$prefix-db" pg_restore -U postgres -d acceptance --no-owner --no-acl --exit-on-error
sql="select 'tenants='||count(*) from tenants union all select 'properties='||count(*) from properties union all select 'rooms='||count(*) from rooms union all select 'reservations='||count(*) from reservations order by 1"
before=$(docker exec "$prefix-db" psql -U postgres -d acceptance -Atc "$sql")
docker run --pull=never --rm --name "$prefix-migrate" --network "$network" --memory 768m --cpus 1 \
  -e DATABASE_URL="$dburl" "${images[migrate]}"
after=$(docker exec "$prefix-db" psql -U postgres -d acceptance -Atc "$sql")
[[ "$before" == "$after" ]]
echo "QA snapshot entity counts preserved"
# Copy only non-secret settings needed for the existing synthetic QA mode.
# Keep duplicate values deterministic; refuse conflicting duplicates.
docker inspect "$source_api" | python3 -c '
import json,sys
allow=set("APP_ENV AUTH_TRUST_PROXY_HEADERS COOKIE_DOMAIN COOKIE_SECURE CORS_ORIGINS ENABLE_CRM ENABLE_GUEST_OS ENABLE_KITCHEN ENABLE_PMS ENABLE_PUBLIC_SITE ENABLE_SERVICE_POINT_QR ENABLE_STAFF LAUNCH_PROFILE MARINA_CURRENCY MARINA_CUSTOMER_SITE_SAFE_MODE MARINA_SHARED_AUTH_PREVIEW_ENABLED MARINA_TENANT_CODE MARINA_TENANT_CONTEXT_ENABLED MARINA_TIMEZONE PROPERTY_CODE RATE_PLAN_CODE".split())
vals={}
for item in json.load(sys.stdin)[0]["Config"]["Env"]:
    k,_,v=item.partition("=")
    if k in allow:
        if k in vals and vals[k]!=v: raise SystemExit("Conflicting QA setting: "+k)
        if "\n" in v or "\r" in v: raise SystemExit("Multiline setting: "+k)
        vals[k]=v
for k,v in sorted(vals.items()): print(k+"="+v)
' > "$scratch/api.env"
# These external integrations must remain disabled even if QA settings change.
cat >> "$scratch/api.env" <<EOF
DATABASE_URL=$dburl
RELEASE_SHA=$sha
ENABLE_AI_SALES=false
ENABLE_AUTOMATION=false
ENABLE_GREEN_API_CONNECTION=false
ENABLE_MKASSA=false
ENABLE_PAYMENT_OPERATIONS=false
REQUIRE_AUTOMATION_SERVICE=false
EOF
docker run --pull=never --rm -d --name "$prefix-api" --network "$network" --network-alias api \
  --memory 1024m --cpus 1 --env-file "$scratch/api.env" "${images[api]}" >/dev/null
api_status() {
  docker exec "$prefix-api" python -c '
import sys,urllib.request,urllib.error
try:
    r=urllib.request.urlopen("http://127.0.0.1:8000"+sys.argv[1],timeout=3); print(r.status)
except urllib.error.HTTPError as e: print(e.code)
' "$1"
}
ready=false
for i in $(seq 1 60); do
  if [[ $(api_status /health/ready 2>/dev/null || true) == 200 ]]; then ready=true; break; fi
  sleep 2
done
[[ $ready == true ]]
[[ $(api_status /api/v1/auth/mode) == 200 ]]
[[ $(api_status /api/v1/auth/me) == 401 ]]
echo "API readiness/auth: PASS"
# Start one web component at a time to limit memory use on the existing host.
for component in admin staff guest-web; do
  case "$component" in
    admin) port=3001;;
    staff) port=3002;;
    guest-web) port=3000;;
  esac
  docker run --pull=never --rm -d --name "$prefix-$component" --network "$network" \
    --memory 768m --cpus 1 -e CORE_API_URL=http://api:8000 "${images[$component]}" >/dev/null
  status=""
  for i in $(seq 1 60); do
    status=$(docker exec "$prefix-$component" node -e 'fetch("http://127.0.0.1:"+process.argv[1]+"/",{redirect:"manual"}).then(r=>console.log(r.status)).catch(()=>process.exit(1))' "$port" 2>/dev/null || true)
    [[ "$status" =~ ^[234][0-9][0-9]$ ]] && break
    sleep 2
  done
  if [[ $component == guest-web ]]; then
    # Guest app has only /g routes; root may deliberately return 404.
    [[ "$status" =~ ^[23][0-9][0-9]$ || $status == 404 ]]
  else
    [[ "$status" =~ ^[23][0-9][0-9]$ ]]
  fi
  printf '%s root HTTP %s\n' "$component" "$status"
  docker stop "$prefix-$component" >/dev/null
done
echo MARINA_IMMUTABLE_IMAGE_QA_SMOKE_PASS
