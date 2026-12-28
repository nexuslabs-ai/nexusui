import SwiftUI

#if os(macOS)
  import AppKit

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

    var layer: CALayer { content.layer! }

    /// The first element is the view that holds everything, which nobody hears about.
    var nodes: [NSObject] { Array(content.reachable.dropFirst()) }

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
#else
  import UIKit

  @MainActor
  final class PlatformWindow {
    private let window = UIWindow()
    private let content: UIView

    init(showing view: some View, size: CGSize) {
      Self.turnOnAccessibility
      let controller = UIHostingController(rootView: view)
      content = controller.view
      window.frame = CGRect(origin: .zero, size: size)
      window.rootViewController = controller
      window.makeKeyAndVisible()
    }

    /// SwiftUI describes a view to assistive technology only while this is on, and
    /// Apple has no public way to turn it on.
    private static let turnOnAccessibility: Void = {
      let library = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW)
      guard let function = dlsym(library, "_AXSSetAutomationEnabled") else {
        fatalError("This version of the system has no _AXSSetAutomationEnabled.")
      }
      unsafeBitCast(function, to: (@convention(c) (Int32) -> Void).self)(1)
    }()

    var layer: CALayer { window.layer }

    var nodes: [NSObject] { content.reachable }

    /// Presses the way VoiceOver does, because a test can't make a touch.
    func press(_ node: NSObject) {
      _ = node.accessibilityActivate()
    }
  }

  @MainActor
  extension NSObject {
    var element: Element {
      Element(
        name: accessibilityLabel,
        value: accessibilityValue,
        isButton: accessibilityTraits.contains(.button),
        isDisabled: accessibilityTraits.contains(.notEnabled))
    }

    fileprivate var reachable: [NSObject] {
      let children = accessibilityElements as? [NSObject] ?? (self as? UIView)?.subviews ?? []
      return (isAccessibilityElement ? [self] : []) + children.flatMap { $0.reachable }
    }
  }
#endif
