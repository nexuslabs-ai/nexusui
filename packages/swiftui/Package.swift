// swift-tools-version: 6.2
import PackageDescription

let package = Package(
  name: "NexusUI",
  platforms: [.iOS(.v26), .macOS(.v26), .watchOS(.v26), .tvOS(.v26), .visionOS(.v26)],
  products: [
    // The SwiftUI driver layer and headless parts.
    .library(name: "Nexus", targets: ["Nexus"]),
    // The styled components users own, built on Nexus.
    .library(name: "NexusUI", targets: ["NexusUI"]),
  ],
  targets: [
    .target(name: "Nexus"),
    .target(name: "NexusUI", dependencies: ["Nexus"]),
  ]
)
