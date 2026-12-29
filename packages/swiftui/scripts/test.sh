#!/bin/sh
# Runs the tests on every Apple platform, or only on the ones named, such as `test.sh mac watch`.
set -eu
cd "$(dirname "$0")/.."

# The first simulator of a device, on the version that ships with the selected Xcode.
simulator() {
  version=$(xcrun --sdk "$3" --show-sdk-version)
  xcrun simctl list devices available "$2 $version" |
    sed -n "s/^ *$1.*(\([0-9A-F-]\{36\}\)).*/id=\1/p" | head -1
}

destination() {
  case $1 in
    mac) echo 'platform=macOS' ;;
    iphone) simulator iPhone iOS iphonesimulator ;;
    ipad) simulator iPad iOS iphonesimulator ;;
    tv) simulator 'Apple TV' tvOS appletvsimulator ;;
    vision) simulator 'Apple Vision' visionOS xrsimulator ;;
    watch) simulator 'Apple Watch' watchOS watchsimulator ;;
  esac
}

platforms=${*:-mac iphone ipad tv vision watch}

# Replaces the script's arguments with a destination for each platform.
set --
for platform in $platforms; do
  set -- "$@" -destination "$(destination "$platform")"
done

# One at a time, because several simulators at once can overload a computer.
xcodebuild test -project Tests/App/TestApp.xcodeproj -scheme TestApp \
  -disable-concurrent-destination-testing "$@"
