#!/usr/bin/env bash
set -euo pipefail

scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
log="$scratch/gradle.log"

probe_artifact() {
  local label=$1 path=$2 checksum=$3 result status effective actual rc=0
  result=$(curl -q --silent --show-error --location --max-redirs 4 \
    --proto '=https' --proto-redir '=https' --connect-timeout 7 --max-time 18 \
    --max-filesize 2097152 --output "$scratch/artifact" \
    --write-out '%{http_code} %{url_effective}' \
    "https://plugins.gradle.org/m2/org/gradle/toolchains/$path" 2>/dev/null) || rc=$?
  read -r status effective <<< "$result"
  case "$effective" in
    https://plugins.gradle.org/*|https://plugins-artifacts.gradle.org/*) ;;
    *) echo "FOOJAY_PROBE $label=unexpected_endpoint"; return 1 ;;
  esac
  if [ "$rc" -eq 28 ] || { [ "$rc" -eq 0 ] && [[ "$status" =~ ^(429|502|503|504)$ ]]; }; then
    echo "FOOJAY_PROBE $label=transient curl=$rc http=$status"
    return 75
  fi
  if [ "$rc" -ne 0 ] || [ "$status" != 200 ]; then
    echo "FOOJAY_PROBE $label=unavailable curl=$rc http=$status"
    return 1
  fi
  actual=$(sha256sum "$scratch/artifact")
  if [ "${actual%% *}" != "$checksum" ]; then
    echo "FOOJAY_PROBE $label=checksum_mismatch"
    return 1
  fi
  echo "FOOJAY_PROBE $label=checksum_verified"
}

probe_foojay() {
  local marker=org.gradle.toolchains.foojay-resolver-convention.gradle.plugin
  probe_artifact marker "foojay-resolver-convention/$marker/1.0.0/$marker-1.0.0.pom" \
    f133249a18754ae6a1d2701d00d849b1afba7b0683ddb5fc1b18a70071cec2fa || return $?
  probe_artifact implementation-pom foojay-resolver/1.0.0/foojay-resolver-1.0.0.pom \
    9bc48b49e422d9edabc396ac18d8b041dfc22212d7fae8e35667d285d481029a || return $?
  probe_artifact implementation-jar foojay-resolver/1.0.0/foojay-resolver-1.0.0.jar \
    78b86a47dfdf7697c9bd15da78983fd80da7247d6e02fc106bdf07e0388b60a8
}

if [ "${1:-}" = --probe-foojay ]; then
  probe_foojay
  exit
fi

if ./gradlew :app:assembleRelease --no-daemon --info --stacktrace 2>&1 | tee "$log"; then
  exit 0
else
  status=$?
fi

# Probe only this pinned plugin, and never feed the downloads into Gradle.
plugin='org\.gradle\.toolchains\.foojay-resolver-convention.*1\.0\.0([^0-9.]|$)'
if grep -Eiq "(UnknownPluginException|could not resolve plugin artifact).*$plugin|$plugin.*was not found" "$log"; then
  probe_status=0
  probe_foojay || probe_status=$?
  if [ "$probe_status" -eq 75 ] ||
     { [ "$probe_status" -eq 0 ] &&
       grep -Eiq 'Read timed out|Connect timed out|Connection reset|status code (429|502|503|504)' "$log"; }; then
    echo 'Retrying Gradle once after a transient Foojay resolver download error'
    sleep 10
    ./gradlew :app:assembleRelease --no-daemon --info --stacktrace
    exit
  fi
fi
exit "$status"
