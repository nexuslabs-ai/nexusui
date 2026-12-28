#!/bin/sh
# Runs the tests on an iPhone simulator.
set -eu
cd "$(dirname "$0")/.."

# The simulator that ships with the selected Xcode.
IOS_VERSION=$(xcrun --sdk iphonesimulator --show-sdk-version)
export IOS_VERSION
simulator=$(xcrun simctl list devices "iOS $IOS_VERSION" | sed -n 's/^ *iPhone 17 (\([0-9A-F-]*\)).*/\1/p')

# React Native's frameworks and generated sources aren't committed.
(cd test/app/ios && npx react-native spm update --yes)

# Building under ~/Desktop or ~/Documents makes xcodebuild hang, so use Xcode's own folder.
derived_data=$HOME/Library/Developer/Xcode/DerivedData/NexusTestApp
xcodebuild build -quiet \
  -project test/app/ios/NexusTestApp.xcodeproj \
  -scheme NexusTestApp \
  -destination "id=$simulator" \
  -derivedDataPath "$derived_data"

# Harness keeps an app that is already installed, even an old build.
xcrun simctl bootstatus "$simulator" -b
xcrun simctl install "$simulator" "$derived_data/Build/Products/Debug-iphonesimulator/NexusTestApp.app"

npx react-native-harness --harnessRunner ios \
  --testPathIgnorePatterns '\.android\.test\.tsx$'
