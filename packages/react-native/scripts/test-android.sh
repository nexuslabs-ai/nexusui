#!/bin/sh
# Runs the tests on an Android emulator.
set -eu
cd "$(dirname "$0")/.."

test/app/android/gradlew -p test/app/android :app:assembleDebug

HARNESS_APP_PATH=test/app/android/app/build/outputs/apk/debug/app-debug.apk \
  npx react-native-harness --harnessRunner android
