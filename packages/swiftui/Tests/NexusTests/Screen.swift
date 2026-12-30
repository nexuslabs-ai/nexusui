import SwiftUI
import Testing

/// Holds every suite that uses a `Screen`. They run one at a time, because there is
/// only one mouse or finger.
@Suite(.serialized)
enum ScreenTests {}

/// What assistive technology is given for one element.
struct Element: Equatable {
  var name: String?
  var value: String?
  var isButton = false
  var isDisabled = false
}

/// A solid colour that stands in for something a person sees.
enum Swatch: UInt32 {
  case red = 0xFF00_00FF
  case green = 0x00FF_00FF
  case blue = 0x0000_FFFF
  case yellow = 0xFFFF_00FF
  case magenta = 0xFF00_FFFF
  case cyan = 0x00FF_FFFF

  var color: Color {
    func channel(_ shift: UInt32) -> Double { Double(rawValue >> shift & 0xFF) / 255 }
    return Color(.sRGB, red: channel(24), green: channel(16), blue: channel(8))
  }
}

/// Waits for `read` to give `expected`, because the screen updates a moment after a change.
@MainActor
func expectSoon<Value: Equatable>(
  _ expected: Value,
  sourceLocation: SourceLocation = #_sourceLocation,
  _ read: () -> Value
) async {
  let deadline = ContinuousClock.now + .seconds(5)
  while read() != expected, ContinuousClock.now < deadline {
    try? await Task.sleep(for: .milliseconds(20))
  }
  #expect(read() == expected, sourceLocation: sourceLocation)
}

/// Shows a view in a real window, to press it and check what a person gets.
@MainActor
final class Screen {
  private static let size = CGSize(width: 300, height: 100)
  private let window: PlatformWindow

  init(_ view: some View) {
    window = PlatformWindow(showing: view, size: Self.size)
  }

  /// Every element assistive technology can reach.
  var elements: [Element] { window.nodes.map(\.element) }

  /// How wide each swatch shows. One that can't be seen isn't listed.
  var widths: [Swatch: Int] {
    let width = Int(Self.size.width)
    let height = Int(Self.size.height)
    var pixels = [UInt32](repeating: 0, count: width * height)
    let context = CGContext(
      data: &pixels, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
      space: CGColorSpace(name: CGColorSpace.sRGB)!,
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        | CGBitmapInfo.byteOrder32Little.rawValue)!
    window.draw(in: context)

    var columns: [Swatch: Set<Int>] = [:]
    for (index, pixel) in pixels.enumerated() {
      guard let swatch = Swatch(rawValue: pixel) else { continue }
      columns[swatch, default: []].insert(index % width)
    }
    return columns.mapValues(\.count)
  }

  /// Presses with what the device has: a mouse, a finger or a remote.
  func press(_ name: String) async throws {
    try await hold(name) {}
  }

  /// Presses, and lets go when `check` is done.
  func hold(_ name: String, check: () async -> Void) async throws {
    let node = try node(named: name)
    await window.send(isDown: true, to: node)
    await check()
    await window.send(isDown: false, to: node)
  }

  private func node(named name: String) throws -> NSObject {
    try #require(
      window.nodes.first { $0.element.name == name }, "Nothing on screen is called \(name).")
  }
}
