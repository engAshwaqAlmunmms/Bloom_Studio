#!/usr/bin/env bash
# Install the app on a running emulator, arrange a bouquet by touch, and save its photograph.
set -euo pipefail
app=com.engashwaqalmunmms.bloomstudio
adb() { timeout 120 "$(type -P adb)" "$@" < /dev/null; }
shot() { adb exec-out screencap -p > "android-$1.png" || true; }
fail() { shot failed; echo "::error::$1"; exit 1; }
trap 'adb logcat -d -t 3000 | grep -iE "bloom|chromium|AndroidRuntime|FATAL" | tail -150 > android-log.txt || true' EXIT

# Wait for a button with this label, then tap the middle of it.
press() {
  for _ in $(seq 1 30); do
    adb shell uiautomator dump /sdcard/screen.xml > /dev/null 2>&1 || true
    at=$(adb shell cat /sdcard/screen.xml 2> /dev/null | python3 -c '
import re, sys
for node in re.findall(r"<node[^>]*>", sys.stdin.read()):
    label = re.search(r"(?:text|content-desc)=\"[^\"]*" + re.escape(sys.argv[1]), node)
    box = re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"", node)
    if label and box:
        a, b, c, d = map(int, box.groups())
        if c > a and d > b:
            print((a + c) // 2, (b + d) // 2)
            break
' "$1" || true)
    if [ -n "$at" ]; then
      shot "$2"
      # shellcheck disable=SC2086
      adb shell input tap $at
      return
    fi
    sleep 4
  done
  fail "The button '$1' did not appear"
}

adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell settings put system screen_off_timeout 1800000
adb logcat -c || true
adb shell am start -W -n "$app/.MainActivity"
sleep 20
press "Rearrange this one" 1-home
press "Finish" 2-studio
press "Save image" 3-photo

for _ in $(seq 1 20); do
  if adb shell ls "/sdcard/Pictures/Bloom\ Studio/" 2> /dev/null | grep -q png; then
    adb shell pidof "$app" > /dev/null || fail "The app closed after saving"
    echo "The bouquet was saved to the photo library."
    exit 0
  fi
  sleep 4
done
fail "No photograph was saved"
