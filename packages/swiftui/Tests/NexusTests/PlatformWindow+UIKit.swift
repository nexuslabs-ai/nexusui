#if !os(macOS)
  import SwiftUI
  import Testing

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

      private var window: NSObject { (application.value(forKey: "windows") as! [NSObject])[0] }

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
    #if os(tvOS)
      /// The remote presses whatever has focus, so this first gives focus to the window.
      func send(isDown: Bool, to node: NSObject) async {
        if isDown {
          let focus = UIFocusSystem.focusSystem(for: window)!
          focus.requestFocusUpdate(to: window)
          focus.updateFocusIfNeeded()
        }
        InputEvent(selectIsDown: isDown).send(to: window, of: application)
        await expectSoon(isDown) { isHeld(by: "_pressesEventForWindow:", "allPresses") }
      }
    #else
      func send(isDown: Bool, to node: NSObject) async {
        let frame = (node.value(forKey: "accessibilityFrame") as! NSValue).cgRectValue
        let middle = CGPoint(x: frame.midX, y: frame.midY)
        InputEvent(fingerAt: middle, isDown: isDown).send(to: window, of: application)
        await expectSoon(isDown) { isHeld(by: "_touchesEventForWindow:", "allTouches") }
      }
    #endif

    /// Whether the app has a finger or a remote button down. It handles each one a moment later.
    private func isHeld(by event: String, _ contacts: String) -> Bool {
      let event = application.perform(NSSelectorFromString(event), with: window)
      let current = event?.takeUnretainedValue() as? NSObject
      return (current?.value(forKey: contacts) as? NSSet)?.count ?? 0 > 0
    }
  }

  // A Watch has all of UIKit, but its SDK doesn't declare it, so the app and its elements are
  // read by key.
  @MainActor
  private var application: NSObject {
    let application = NSClassFromString("UIApplication") as! NSObject.Type
    return application.value(forKey: "sharedApplication") as! NSObject
  }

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
