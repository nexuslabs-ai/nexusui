#if os(macOS)
  import SwiftUI

  @MainActor
  final class PlatformWindow {
    private let window: NSWindow
    private let content: NSView

    init(showing view: some View, size: CGSize) {
      // SwiftUI describes a view to assistive technology only after VoiceOver sets this flag.
      NSApplication.shared.setValue(true, forKey: "accessibilityEnhancedUserInterface")

      // Off to the side, so tests don't cover the developer's own windows.
      let origin = CGPoint(x: -10_000, y: 0)
      window = NSWindow(
        contentRect: CGRect(origin: origin, size: size), styleMask: .borderless,
        backing: .buffered, defer: false)
      window.isReleasedWhenClosed = false
      content = NSHostingView(rootView: view)
      content.wantsLayer = true
      window.contentView = content
      window.orderFrontRegardless()
    }

    /// The first element is the view that holds everything, which nobody hears about.
    var nodes: [NSObject] { Array(content.reachable.dropFirst()) }

    func draw(in context: CGContext) {
      content.layer!.render(in: context)
    }

    func press(_ node: NSObject) {
      sendMouse(.leftMouseDown, to: node)
      sendMouse(.leftMouseUp, to: node)
    }

    func sendMouse(_ type: NSEvent.EventType, to node: NSObject) {
      let frame = node.value(forKey: "accessibilityFrame") as! CGRect
      let point = window.convertPoint(fromScreen: CGPoint(x: frame.midX, y: frame.midY))
      let event = NSEvent.mouseEvent(
        with: type, location: point, modifierFlags: [],
        timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber,
        context: nil, eventNumber: 0, clickCount: 1, pressure: 1)
      window.sendEvent(event!)
    }
  }

  // SwiftUI's elements don't declare `NSAccessibilityProtocol`, so they are read by key.
  extension NSObject {
    var element: Element {
      Element(
        name: value(forKey: "accessibilityLabel") as? String,
        value: value(forKey: "accessibilityValue") as? String,
        isButton: value(forKey: "accessibilityRole") as? String == "AXButton",
        isDisabled: value(forKey: "accessibilityEnabled") as? Bool == false)
    }

    fileprivate var reachable: [NSObject] {
      let children = value(forKey: "accessibilityChildren") as? [NSObject] ?? []
      let isElement = value(forKey: "accessibilityElement") as? Bool == true
      return (isElement ? [self] : []) + children.flatMap(\.reachable)
    }
  }
#endif
