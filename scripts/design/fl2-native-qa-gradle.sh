#!/usr/bin/env bash
set -euo pipefail

log=$(mktemp)
trap 'rm -f "$log"' EXIT

if ./gradlew :app:assembleRelease --no-daemon --stacktrace 2>&1 | tee "$log"; then
  exit 0
else
  status=$?
fi

# A previous run resolved this exact plugin. Retry once only if its failure
# includes a transient transport error, not for a bare "plugin not found".
if grep -Eq 'org\.gradle\.toolchains\.foojay-resolver-convention.*1\.0\.0([^0-9.]|$)' "$log" &&
   grep -Eiq 'Read timed out|Connect timed out|Connection reset|status code (429|502|503|504)' "$log"; then
  echo 'Retrying Gradle once after a transient Foojay resolver download error'
  sleep 10
  ./gradlew :app:assembleRelease --no-daemon --stacktrace
else
  exit "$status"
fi
