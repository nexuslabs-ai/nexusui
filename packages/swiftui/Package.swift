// swift-tools-version: 6.2
import PackageDescription

// The SwiftUI driver layer and headless parts.
let package = Package(
  name: "Nexus",
  platforms: [.iOS(.v26), .macOS(.v26), .watchOS(.v26), .tvOS(.v26), .visionOS(.v26)],
  products: [.library(name: "Nexus", targets: ["Nexus"])],
  targets: [
    .target(name: "Nexus"),
    .testTarget(name: "NexusTests", dependencies: ["Nexus"]),
  ]
)
