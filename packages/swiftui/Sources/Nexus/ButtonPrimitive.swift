import SwiftUI

extension EnvironmentValues {
  @Entry var buttonLoading = false
  /// Root has an `icon`, so it shows alone.
  @Entry var buttonIconOnly = false
}

/// Button's headless parts. Style them with a `ButtonStyle`.
public enum ButtonPrimitive {
  /// The pressable element: a SwiftUI `Button` that Label names. Disable it
  /// with `.disabled(_:)`.
  public struct Root<Icon: View, Content: View>: View {
    let loading: Bool
    let icon: Icon?
    let action: () -> Void
    let content: Content

    /// - Parameters:
    ///   - loading: Shows the action is in progress. Also disables the button.
    ///   - icon: Shows this icon alone. The label becomes a name only assistive
    ///     technology reads, and StartIcon and EndIcon don't show.
    public init(
      loading: Bool = false,
      icon: Icon? = EmptyView?.none,
      action: @escaping () -> Void,
      @ViewBuilder content: () -> Content
    ) {
      self.loading = loading
      self.icon = icon
      self.action = action
      self.content = content()
    }

    public var body: some View {
      SwiftUI.Button(action: action) {
        ZStack {
          if let icon, !loading {
            icon.accessibilityHidden(true)
          }
          content
        }
        .environment(\.buttonLoading, loading)
        .environment(\.buttonIconOnly, icon != nil)
      }
      .disabled(loading)
      // SwiftUI has no busy state, so a loading button says "Busy" as its value.
      .accessibilityValue("Busy", isEnabled: loading)
    }
  }

  /// A decorative icon before the label. Hidden from assistive technology, and
  /// removed while loading or when Root has an `icon`.
  public struct StartIcon<Content: View>: View {
    @Environment(\.buttonLoading) private var loading
    @Environment(\.buttonIconOnly) private var iconOnly
    let content: Content

    public init(@ViewBuilder content: () -> Content) {
      self.content = content()
    }

    public var body: some View {
      if !loading && !iconOnly {
        content.accessibilityHidden(true)
      }
    }
  }

  /// A decorative icon after the label. Hidden from assistive technology, and
  /// removed while loading or when Root has an `icon`.
  public struct EndIcon<Content: View>: View {
    @Environment(\.buttonLoading) private var loading
    @Environment(\.buttonIconOnly) private var iconOnly
    let content: Content

    public init(@ViewBuilder content: () -> Content) {
      self.content = content()
    }

    public var body: some View {
      if !loading && !iconOnly {
        content.accessibilityHidden(true)
      }
    }
  }

  /// The button's text, and always its name. With an `icon` it is a hidden
  /// name; while loading it keeps its place but isn't shown.
  public struct Label<Content: View>: View {
    @Environment(\.buttonLoading) private var loading
    @Environment(\.buttonIconOnly) private var iconOnly
    let content: Content

    public init(@ViewBuilder content: () -> Content) {
      self.content = content()
    }

    public var body: some View {
      // One row, or SwiftUI repeats the whole name for each view in `content`.
      HStack { content }
        .frame(width: iconOnly ? 0 : nil, height: iconOnly ? 0 : nil)
        .opacity(loading || iconOnly ? 0 : 1)
        // SwiftUI drops a transparent view from the button's name.
        .accessibilityRepresentation { content }
    }
  }

  /// Shows the action is in progress. Present only while loading, and hidden
  /// from assistive technology.
  public struct LoadingIndicator<Content: View>: View {
    @Environment(\.buttonLoading) private var loading
    let content: Content

    public init(@ViewBuilder content: () -> Content) {
      self.content = content()
    }

    public var body: some View {
      if loading {
        content.accessibilityHidden(true)
      }
    }
  }
}
