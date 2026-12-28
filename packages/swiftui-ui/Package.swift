// swift-tools-version: 6.2
import PackageDescription

// The styled components users own, built on Nexus.
let package = Package(
  name: "NexusUI",
  platforms: [.iOS(.v26), .macOS(.v26), .watchOS(.v26), .tvOS(.v26), .visionOS(.v26)],
  products: [.library(name: "NexusUI", targets: ["NexusUI"])],
  dependencies: [.package(path: "../swiftui")],
  targets: [
    .target(name: "NexusUI", dependencies: [.product(name: "Nexus", package: "swiftui")])
  ]
)
