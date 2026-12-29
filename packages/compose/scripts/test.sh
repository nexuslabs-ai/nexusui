#!/bin/sh
# Runs the tests on a phone and a tablet emulator, which Gradle creates, starts and stops.
set -eu
cd "$(dirname "$0")/.."

./gradlew phoneDebugAndroidTest tabletDebugAndroidTest
