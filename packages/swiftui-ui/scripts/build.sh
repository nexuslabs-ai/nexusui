#!/bin/sh
# Builds the styled library, and the headless one it uses, for every Apple platform.
set -eu
cd "$(dirname "$0")/.."

for platform in macOS iOS tvOS visionOS watchOS; do
  echo "Building for $platform"
  xcodebuild build -quiet -scheme NexusUI -destination "generic/platform=$platform" \
    CODE_SIGNING_ALLOWED=NO
done
