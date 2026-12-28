#!/bin/sh
# Runs the tests on an iPhone simulator.
set -eu
cd "$(dirname "$0")/.."

# The simulator that ships with the selected Xcode.
IOS_VERSION=$(xcrun --sdk iphonesimulator --show-sdk-version)
export IOS_VERSION

# A new simulator each time, because Harness keeps an app that is already installed.
xcrun simctl delete NexusTestApp 2>/dev/null || true
simulator=$(xcrun simctl create NexusTestApp 'iPhone 17' "iOS$IOS_VERSION")

# React Native's frameworks and generated sources aren't committed.
(cd test/app/ios && npx react-native spm update --yes)

# Building under ~/Desktop or ~/Documents makes xcodebuild hang, so use Xcode's own folder.
derived_data=$HOME/Library/Developer/Xcode/DerivedData/NexusTestApp
xcodebuild build -quiet \
  -project test/app/ios/NexusTestApp.xcodeproj \
  -scheme NexusTestApp \
  -destination "id=$simulator" \
  -derivedDataPath "$derived_data"

# Only on CI, and only in a simulator it starts itself, does Harness turn off
# the iOS services that slow the tests down.
export CI=true
HARNESS_APP_PATH=$derived_data/Build/Products/Debug-iphonesimulator/NexusTestApp.app \
  npx react-native-harness --harnessRunner ios \
  --testPathIgnorePatterns '\.android\.test\.tsx$'
