import Nexus
import SwiftUI
import Testing

private let background = Swatch.cyan
private let disk = Swatch.red
private let label = Swatch.blue
private let arrow = Swatch.green
private let star = Swatch.magenta
private let spinner = Swatch.yellow

private struct SaveButton: View {
  var loading = false
  var icon: Swatch?
  var action: () -> Void = {}

  var body: some View {
    ButtonPrimitive.Root(loading: loading, icon: icon.map { square($0, 20) }, action: action) {
      HStack(spacing: 0) {
        ButtonPrimitive.StartIcon { square(disk, 20) }
        ButtonPrimitive.Label { Text("Save").frame(width: 60, height: 20).background(label.color) }
        ButtonPrimitive.EndIcon { square(arrow, 20) }
      }
      .overlay {
        ButtonPrimitive.LoadingIndicator { square(spinner, 10) }
      }
    }
    .buttonStyle(PlainStyle())
  }

  private func square(_ swatch: Swatch, _ size: CGFloat) -> some View {
    swatch.color.frame(width: size, height: size)
  }
}

/// Pads the button, so its own width shows around its content.
private struct PlainStyle: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label.padding(10).background(background.color)
  }
}

private let on = Swatch.blue
private let off = Swatch.red
private let pressed = Swatch.green

/// A design system's own style, with a colour for each state.
private struct BrandStyle: ButtonStyle {
  @Environment(\.isEnabled) private var isEnabled

  func makeBody(configuration: Configuration) -> some View {
    let background = configuration.isPressed ? pressed : isEnabled ? on : off
    configuration.label.frame(width: 80, height: 30).background(background.color)
  }
}

@MainActor
@Observable
private final class ProfileForm {
  var saving = false
  var timesSent = 0

  func save() {
    timesSent += 1
    saving = true
  }
}

private struct ProfileScreen: View {
  let form: ProfileForm

  var body: some View {
    SaveButton(loading: form.saving, action: form.save)
  }
}

extension ScreenTests {
  @MainActor
  struct ButtonTests {
    @Test func `saving a form sends it once, however often Save is pressed, then Save works again`()
      async throws
    {
      let idle = [background: 120, disk: 20, label: 60, arrow: 20]
      // The spinner replaces what was showing, and the label keeps its place.
      let saving = [background: 80, spinner: 10]

      let form = ProfileForm()
      let screen = Screen(ProfileScreen(form: form))
      await expectSoon(idle) { screen.widths }

      try screen.press("Save")
      await expectSoon(saving) { screen.widths }
      try screen.press("Save")

      form.saving = false
      await expectSoon(idle) { screen.widths }
      #expect(form.timesSent == 1)

      try screen.press("Save")
      await expectSoon(2) { form.timesSent }
    }

    @Test func `an icon button shows its icon alone, then only the spinner`() async {
      let idle = Screen(SaveButton(icon: star))
      await expectSoon([background: 40, star: 20]) { idle.widths }

      let loading = Screen(SaveButton(loading: true, icon: star))
      await expectSoon([background: 20, spinner: 10]) { loading.widths }
    }

    @Test func `a design system's own style knows when the button is off, loading or pressed`()
      async throws
    {
      func button(loading: Bool = false) -> some View {
        ButtonPrimitive.Root(loading: loading, action: {}) {
          ButtonPrimitive.Label { Text("Save") }
        }
        .buttonStyle(BrandStyle())
      }

      let screen = Screen(button())
      await expectSoon([on: 80]) { screen.widths }

      let disabled = Screen(button().disabled(true))
      await expectSoon([off: 80]) { disabled.widths }

      let loading = Screen(button(loading: true))
      await expectSoon([off: 80]) { loading.widths }

      #if os(macOS)
        try await screen.hold("Save") {
          await expectSoon([pressed: 80]) { screen.widths }
        }
      #endif
    }
  }
}
