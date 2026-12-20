#!/usr/bin/env bash
# Install the app on a running emulator, arrange a bouquet by touch, and save its photograph.
set -euo pipefail
adb() { timeout 60 "$(type -P adb)" "$@" < /dev/null; }
app=com.engashwaqalmunmms.bloomstudio
size=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1)
w=${size%x*} h=${size#*x}
tap() { adb shell input tap $((w * $1 / 100)) $((h * $2 / 100)); sleep "${3:-2}"; }
shot() { adb exec-out screencap -p > "android-$1.png"; }
trap 'adb logcat -d -t 3000 | grep -iE "bloom|chromium|AndroidRuntime|FATAL" | tail -150 > android-log.txt || true' EXIT

adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell settings put system screen_off_timeout 1800000
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
sleep 60               # emulators paint the first bouquet slowly
shot 1-home
tap 50 87 40           # rearrange the house bouquet
shot 2-studio
tap 86 8 40            # finish
shot 3-photo
tap 75 92 25           # save the image
shot 4-saved
adb shell pidof "$app"
adb shell ls "/sdcard/Pictures/Bloom\ Studio/" | tee android-files.txt
grep -q png android-files.txt
