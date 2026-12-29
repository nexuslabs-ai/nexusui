#!/bin/sh
# Runs the tests on this Mac, then on iPhone, iPad, Apple TV and Apple Vision Pro simulators.
set -eu
cd "$(dirname "$0")/.."

swift test

# The first simulator of a device, on the version that ships with the selected Xcode.
simulator() {
  version=$(xcrun --sdk "$3" --show-sdk-version)
  xcrun simctl list devices available "$2 $version" |
    sed -n "s/^ *$1.*(\([0-9A-F-]\{36\}\)).*/\1/p" | head -1
}

# One at a time, because several simulators at once can overload a computer.
xcodebuild test -scheme Nexus -disable-concurrent-destination-testing \
  -destination "id=$(simulator iPhone iOS iphonesimulator)" \
  -destination "id=$(simulator iPad iOS iphonesimulator)" \
  -destination "id=$(simulator 'Apple TV' tvOS appletvsimulator)" \
  -destination "id=$(simulator 'Apple Vision' visionOS xrsimulator)"
