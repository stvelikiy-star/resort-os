#!/usr/bin/env bash
# Called by android-emulator-runner after the QA emulator is ready.
set -euo pipefail
mkdir -p android-qa-evidence
adb install -r apps/mobile/android/app/build/outputs/apk/release/app-release.apk
curl -fsSL https://get.maestro.mobile.dev -o "$RUNNER_TEMP/marina-maestro-qa-install.sh"
bash "$RUNNER_TEMP/marina-maestro-qa-install.sh"
test -x "$HOME/.maestro/bin/maestro"
flow="$RUNNER_TEMP/marina-final-qa-android.yaml"
test "$(head -n 1 scripts/design/fl2-native-qa-connect.yaml)" = 'appId: kg.go.ms.staff'
{
  echo "appId: $MARINA_QA_APP_ID"
  tail -n +2 scripts/design/fl2-native-qa-connect.yaml
} > "$flow"
private_log="$RUNNER_TEMP/marina-android-maestro-private.log"
if "$HOME/.maestro/bin/maestro" test "$flow" > "$private_log" 2>&1; then
  :
else
  maestro_status=$?
  timeout 10s adb exec-out screencap -p > android-qa-evidence/failure-login.png 2>/dev/null || true
  process=unknown foreground=unknown crash=unknown
  if pids=$(timeout 10s adb shell "pidof '$MARINA_QA_APP_ID'; rc=\$?; test \$rc -le 1" 2>/dev/null); then
    process=absent
    if [[ "$pids" =~ [0-9] ]]; then process=present; fi
  fi
  if activities=$(timeout 10s adb shell dumpsys activity activities 2>/dev/null); then
    foreground=$(awk -v app="$MARINA_QA_APP_ID/" '
      /topResumedActivity:|mResumedActivity:/ {
        for (i=1; i<=NF; i++) if ($i ~ /^[[:alnum:]_.]+\//) {
          if (index($i,app)==1) found=1
          seen=1
        }
      }
      END { print found ? "qa_app" : (seen ? "other" : "unknown") }
    ' <<< "$activities")
  fi
  if crashes=$(timeout 10s adb logcat -b crash -d 2>/dev/null); then
    crash=not_observed
    if grep -Fq -e "Process: $MARINA_QA_APP_ID, PID:" -e ">>> $MARINA_QA_APP_ID <<<" <<< "$crashes"; then
      crash=observed
    fi
  fi
  launch_error=no driver_error=no assertion_error=no
  if grep -Eiq 'unable to launch app|failed to launch app|could not launch app' "$private_log"; then launch_error=yes; fi
  if grep -Eiq 'failed to start.*driver|unable to connect.*driver|driver.*timed out' "$private_log"; then driver_error=yes; fi
  if grep -Eiq 'assertion failed|no visible element found|could not find a visible element' "$private_log"; then assertion_error=yes; fi
  printf 'NATIVE_QA_ANDROID_DIAGNOSTIC exit=%s process=%s foreground=%s crash=%s launch_error=%s driver_error=%s assertion_error=%s\n' \
    "$maestro_status" "$process" "$foreground" "$crash" "$launch_error" "$driver_error" "$assertion_error"
  echo 'NATIVE_QA_ANDROID_LOGIN_SCREEN_FAIL (private log not uploaded)'
  exit "$maestro_status"
fi
adb exec-out screencap -p > android-qa-evidence/login.png
test -s android-qa-evidence/login.png
echo 'NATIVE_QA_ANDROID_LOGIN_SCREEN_PASS; authentication NOT tested'
