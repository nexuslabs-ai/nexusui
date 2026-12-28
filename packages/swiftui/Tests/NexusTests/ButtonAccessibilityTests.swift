import Nexus
import SwiftUI
import Testing

/// An icon that names itself, as one from an icon library can.
private struct Icon: View {
  let name: String

  var body: some View { Image(systemName: name).accessibilityLabel(name) }
}

private struct DraftCount: View {
  let count: Int

  var body: some View { Text("\(count) drafts") }
}

private struct SendButton: View {
  var loading = false
  var icon: String?

  var body: some View {
    ButtonPrimitive.Root(loading: loading, icon: icon.map(Icon.init), action: {}) {
      HStack {
        ButtonPrimitive.StartIcon { Icon(name: "paperplane") }
        ButtonPrimitive.Label {
          Text("Send")
          DraftCount(count: 3)
        }
        ButtonPrimitive.EndIcon { Icon(name: "arrow.right") }
        ButtonPrimitive.LoadingIndicator { Icon(name: "hourglass") }
      }
    }
  }
}

extension ScreenTests {
  @MainActor
  struct ButtonAccessibilityTests {
    @Test(arguments: [nil, "star"])
    func `a screen reader user hears the button's name, and when it is off or busy`(icon: String?)
      async
    {
      let on = Element(name: "Send, 3 drafts", isButton: true)
      let off = Element(name: "Send, 3 drafts", isButton: true, isDisabled: true)
      let busy = Element(name: "Send, 3 drafts", value: "Busy", isButton: true, isDisabled: true)

      let screen = Screen(SendButton(icon: icon))
      await expectSoon([on]) { screen.elements }

      let disabled = Screen(SendButton(icon: icon).disabled(true))
      await expectSoon([off]) { disabled.elements }

      let loading = Screen(SendButton(loading: true, icon: icon))
      await expectSoon([busy]) { loading.elements }
    }
  }
}
