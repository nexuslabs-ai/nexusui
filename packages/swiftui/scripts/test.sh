#!/bin/sh
# Runs the tests on this Mac, then on an iPhone, an Apple TV and an Apple Vision Pro simulator.
set -eu
cd "$(dirname "$0")/.."

swift test

# The first simulator on the version that ships with the selected Xcode.
simulator() {
  version=$(xcrun --sdk "$2" --show-sdk-version)
  xcrun simctl list devices available "$1 $version" | sed -n 's/.*(\([0-9A-F-]\{36\}\)).*/\1/p' | head -1
}

# One at a time, because several simulators at once can overload a computer.
xcodebuild test -scheme Nexus -disable-concurrent-destination-testing \
  -destination "id=$(simulator iOS iphonesimulator)" \
  -destination "id=$(simulator tvOS appletvsimulator)" \
  -destination "id=$(simulator visionOS xrsimulator)"
