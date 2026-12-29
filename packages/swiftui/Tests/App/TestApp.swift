import SwiftUI

/// An empty app for the tests to run in.
@main
struct TestApp: App {
  var body: some Scene {
    #if os(macOS)
      // The tests open their own windows, so this one would only be in the way.
      WindowGroup { AppScreen.shared.view }.defaultLaunchBehavior(.suppressed)
    #else
      WindowGroup { AppScreen.shared.view }
    #endif
  }
}

/// What the app shows. A Watch app can't open another window, so a test shows its view here.
@MainActor
@Observable
final class AppScreen {
  static let shared = AppScreen()

  var view = AnyView(EmptyView())
}
