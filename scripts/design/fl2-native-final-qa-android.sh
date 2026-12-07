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
if ! "$HOME/.maestro/bin/maestro" test "$flow" > "$RUNNER_TEMP/marina-android-maestro-private.log" 2>&1; then
  adb exec-out screencap -p > android-qa-evidence/failure-login.png || true
  echo 'NATIVE_QA_ANDROID_LOGIN_SCREEN_FAIL (private log not uploaded)'
  exit 1
fi
adb exec-out screencap -p > android-qa-evidence/login.png
test -s android-qa-evidence/login.png
echo 'NATIVE_QA_ANDROID_LOGIN_SCREEN_PASS; authentication NOT tested'
