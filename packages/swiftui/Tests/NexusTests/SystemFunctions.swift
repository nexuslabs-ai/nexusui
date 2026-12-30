#if !os(macOS)
  import Foundation

  // Apple has no public way for an app to do these, so they call the system's own functions by name.

  /// SwiftUI describes a view to assistive technology only while this is on.
  @MainActor
  let turnOnAccessibility: Void = {
    typealias SetEnabled = @convention(c) (Int32) -> Void
    let setEnabled: SetEnabled = systemFunction(
      "_AXSSetAutomationEnabled", in: "/usr/lib/libAccessibility.dylib")
    setEnabled(1)
  }()

  /// What a device tells an app when a person uses it. UIKit turns it into a touch or a press.
  struct InputEvent {
    private let event: AnyObject

    #if os(tvOS)
      /// The remote's select button.
      init(selectIsDown isDown: Bool) {
        typealias CreateButton =
          @convention(c) (
            CFAllocator?, _ time: UInt64, _ page: UInt32, _ button: UInt32, _ isDown: Bool,
            _ options: UInt32
          ) -> Unmanaged<AnyObject>
        let createButton: CreateButton = systemFunction("IOHIDEventCreateKeyboardEvent", in: ioKit)

        let consumerPage: UInt32 = 0x0C
        let select: UInt32 = 0x80
        event = createButton(nil, mach_absolute_time(), consumerPage, select, isDown, 0)
          .takeRetainedValue()
      }
    #else
      /// A finger, in the hand it belongs to.
      init(fingerAt point: CGPoint, isDown: Bool) {
        typealias CreateHand =
          @convention(c) (
            CFAllocator?, _ time: UInt64, _ kind: UInt32, _ index: UInt32, _ id: UInt32,
            _ changes: UInt32, _ buttons: UInt32, _ x: Double, _ y: Double, _ z: Double,
            _ pressure: Double, _ twist: Double, _ isNear: Bool, _ isDown: Bool, _ options: UInt32
          ) -> Unmanaged<AnyObject>
        typealias CreateFinger =
          @convention(c) (
            CFAllocator?, _ time: UInt64, _ index: UInt32, _ id: UInt32, _ changes: UInt32,
            _ x: Double, _ y: Double, _ z: Double, _ pressure: Double, _ twist: Double,
            _ isNear: Bool, _ isDown: Bool, _ options: UInt32
          ) -> Unmanaged<AnyObject>
        typealias Append = @convention(c) (_ parent: AnyObject, _ child: AnyObject, UInt32) -> Void
        let createHand: CreateHand = systemFunction("IOHIDEventCreateDigitizerEvent", in: ioKit)
        let createFinger: CreateFinger = systemFunction(
          "IOHIDEventCreateDigitizerFingerEvent", in: ioKit)
        let append: Append = systemFunction("IOHIDEventAppendEvent", in: ioKit)

        let time = mach_absolute_time()
        let hand: UInt32 = 3
        let near: UInt32 = 1 << 0
        let touch: UInt32 = 1 << 1
        event = createHand(nil, time, hand, 0, 0, touch, 0, 0, 0, 0, 0, 0, false, isDown, 0)
          .takeRetainedValue()
        let finger = createFinger(
          nil, time, 1, 1, near | touch, point.x, point.y, 0, 0, 0, isDown, isDown, 0)
        append(event, finger.takeRetainedValue(), 0)
      }
    #endif

    /// Puts the event in the app's queue, where the system puts its own.
    @MainActor
    func send(to window: NSObject, of application: NSObject) {
      typealias Address =
        @convention(c) (
          _ event: AnyObject, _ window: UInt32, Bool, Bool, CFString?, Double, Float
        ) -> Void
      let address: Address = systemFunction(
        "BKSHIDEventSetDigitizerInfo",
        in: "/System/Library/PrivateFrameworks/BackBoardServices.framework/BackBoardServices")

      address(event, window.value(forKey: "contextId") as! UInt32, false, false, nil, 0, 0)
      application.perform(NSSelectorFromString("_enqueueHIDEvent:"), with: event)
    }
  }

  private let ioKit = "/System/Library/Frameworks/IOKit.framework/IOKit"

  private func systemFunction<Function>(_ name: String, in library: String) -> Function {
    guard let function = dlsym(dlopen(library, RTLD_NOW), name) else {
      fatalError("This version of the system has no \(name).")
    }
    return unsafeBitCast(function, to: Function.self)
  }
#endif
