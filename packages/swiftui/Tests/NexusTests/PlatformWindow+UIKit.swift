#if !os(macOS)
  import SwiftUI

  #if os(watchOS)
    @testable import TestApp

    @MainActor
    final class PlatformWindow {
      init(showing view: some View, size: CGSize) {
        turnOnAccessibility
        // In from the edges, where a background would spill into the screen's margins.
        let placed = view.padding(10)
          .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        AppScreen.shared.view = AnyView(placed.id(UUID()))
      }

      private var window: NSObject {
        let application = NSClassFromString("UIApplication") as! NSObject.Type
        let shared = application.value(forKey: "sharedApplication") as! NSObject
        return (shared.value(forKey: "windows") as! [NSObject])[0]
      }

      var nodes: [NSObject] { window.reachable }

      func draw(in context: CGContext) {
        let layer = window.value(forKey: "layer") as! NSObject
        layer.perform(NSSelectorFromString("renderInContext:"), with: context)
      }
    }
  #else
    @MainActor
    final class PlatformWindow {
      private let window: UIWindow

      init(showing view: some View, size: CGSize) {
        turnOnAccessibility
        let scene = UIApplication.shared.connectedScenes.first as! UIWindowScene
        window = UIWindow(windowScene: scene)
        window.frame = CGRect(origin: .zero, size: size)
        window.rootViewController = UIHostingController(rootView: view)
        window.makeKeyAndVisible()
      }

      var nodes: [NSObject] { window.reachable }

      func draw(in context: CGContext) {
        window.layer.render(in: context)
      }
    }
  #endif

  extension PlatformWindow {
    /// Presses the way VoiceOver does, because a test can't make a touch.
    func press(_ node: NSObject) {
      node.perform(NSSelectorFromString("accessibilityActivate"))
    }
  }

  /// SwiftUI describes a view to assistive technology only while this is on, and
  /// Apple has no public way to turn it on.
  @MainActor
  private let turnOnAccessibility: Void = {
    let library = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW)
    guard let function = dlsym(library, "_AXSSetAutomationEnabled") else {
      fatalError("This version of the system has no _AXSSetAutomationEnabled.")
    }
    unsafeBitCast(function, to: (@convention(c) (Int32) -> Void).self)(1)
  }()

  // A Watch has all of UIKit, but its SDK doesn't declare it, so elements are read by key.
  extension NSObject {
    var element: Element {
      let traits = AccessibilityTraits(
        rawValue: value(forKey: "accessibilityTraits") as! UInt64)
      return Element(
        name: value(forKey: "accessibilityLabel") as? String,
        value: value(forKey: "accessibilityValue") as? String,
        isButton: traits.contains(.button),
        isDisabled: traits.contains(.notEnabled))
    }

    fileprivate var reachable: [NSObject] {
      let isElement = value(forKey: "isAccessibilityElement") as! Bool
      return (isElement ? [self] : []) + children.flatMap(\.reachable)
    }

    private var children: [NSObject] {
      if let elements = value(forKey: "accessibilityElements") as? [NSObject] { return elements }
      guard responds(to: NSSelectorFromString("subviews")) else { return [] }
      return value(forKey: "subviews") as! [NSObject]
    }
  }

  /// `UIAccessibilityTraits`, by the values UIKit gives them.
  private struct AccessibilityTraits: OptionSet {
    static let button = Self(rawValue: 1 << 0)
    static let notEnabled = Self(rawValue: 1 << 8)

    let rawValue: UInt64
  }
#endif
