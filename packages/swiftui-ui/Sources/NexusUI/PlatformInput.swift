import SwiftUI

// Each Apple platform builds this file for itself, so a button has one
// appearance per platform. These are the only places the styled Button
// differs between them.
extension View {
  /// Reports pointer hover from a mouse, trackpad or iPad pointer. Apple TV
  /// and Apple Watch have no pointer.
  func trackPointerHover(_ hovered: Binding<Bool>) -> some View {
    #if os(tvOS) || os(watchOS)
      self
    #else
      onHover { hovered.wrappedValue = $0 }
    #endif
  }

  /// A custom button style drops the system's highlight. Apple TV needs it to
  /// show focus, and Vision Pro to show where the person is looking.
  func systemHighlight(_ shape: some Shape) -> some View {
    #if os(tvOS) || os(visionOS)
      contentShape(.hoverEffect, shape).hoverEffect(.highlight)
    #else
      self
    #endif
  }

  /// Apple Watch buttons span the screen's width.
  func watchWidth(fills: Bool) -> some View {
    #if os(watchOS)
      frame(maxWidth: fills ? .infinity : nil)
    #else
      self
    #endif
  }
}
