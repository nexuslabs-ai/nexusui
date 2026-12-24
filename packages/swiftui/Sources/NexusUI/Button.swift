import Nexus
import SwiftUI

public enum NxButtonVariant: Sendable {
  case `default`, secondary, error, destructive, outline, dashed, ghost, link
}

public enum NxButtonSize: Sendable {
  case sm, `default`, lg

  var minHeight: CGFloat {
    switch self {
    case .sm: 32
    case .default: 40
    case .lg: 48
    }
  }

  var padding: CGFloat {
    switch self {
    case .sm: 10
    case .default: 12
    case .lg: 14
    }
  }
}

private struct Colors {
  var background: Color? = nil
  var foreground: Color
  var border: Color? = nil
}

private struct VariantColors {
  var rest: Colors
  var hover: Color? = nil
  var pressed: Color? = nil
  var disabled: Colors

  /// The colours in this state.
  func colors(enabled: Bool, hovered: Bool, pressed isPressed: Bool) -> Colors {
    if !enabled { return disabled }
    var colors = rest
    colors.background = (isPressed ? pressed : nil) ?? (hovered ? hover : nil) ?? rest.background
    return colors
  }
}

private typealias Token = NxTokens.Color

extension NxButtonVariant {
  fileprivate var colors: VariantColors {
    switch self {
    case .default:
      VariantColors(
        rest: Colors(background: Token.primaryBackground, foreground: Token.primaryForeground),
        hover: Token.primaryBackgroundHover,
        pressed: Token.primaryBackgroundActive,
        disabled: Colors(background: Token.primaryDisabled, foreground: Token.primaryForeground))
    case .secondary:
      VariantColors(
        rest: Colors(background: Token.secondaryBackground, foreground: Token.secondaryForeground),
        hover: Token.secondaryBackgroundHover,
        pressed: Token.secondaryBackgroundActive,
        disabled: Colors(background: Token.secondaryDisabled, foreground: Token.disabledForeground))
    case .error:
      VariantColors(
        rest: Colors(foreground: Token.errorSubtleForeground),
        hover: Token.errorSubtleHover,
        pressed: Token.errorSubtleActive,
        disabled: Colors(foreground: Token.disabledForeground))
    case .destructive:
      VariantColors(
        rest: Colors(background: Token.errorBackground, foreground: Token.errorForeground),
        hover: Token.errorBackgroundHover,
        pressed: Token.errorBackgroundActive,
        disabled: Colors(background: Token.errorDisabled, foreground: Token.errorForeground))
    case .outline:
      VariantColors(
        rest: Colors(
          background: Token.container, foreground: Token.foreground, border: Token.borderDefault),
        hover: Token.containerHover,
        pressed: Token.containerActive,
        disabled: Colors(
          background: Token.secondaryDisabled, foreground: Token.disabledForeground,
          border: Token.borderDisabled))
    case .dashed:
      VariantColors(
        rest: Colors(
          background: Token.container, foreground: Token.foreground, border: Token.borderDefault),
        hover: Token.containerHover,
        pressed: Token.containerActive,
        disabled: Colors(
          background: Token.disabled, foreground: Token.disabledForeground,
          border: Token.borderDisabled))
    case .ghost:
      VariantColors(
        rest: Colors(foreground: Token.foreground),
        hover: Token.containerHover,
        pressed: Token.containerActive,
        disabled: Colors(foreground: Token.disabledForeground))
    case .link:
      VariantColors(
        rest: Colors(foreground: Token.primarySubtleForeground),
        disabled: Colors(foreground: Token.disabledForeground))
    }
  }
}

private struct NxButtonStyle: ButtonStyle {
  let variant: NxButtonVariant
  let size: NxButtonSize
  let iconOnly: Bool

  func makeBody(configuration: Configuration) -> some View {
    NxButtonBody(configuration: configuration, variant: variant, size: size, iconOnly: iconOnly)
  }
}

private struct NxButtonBody: View {
  @Environment(\.isEnabled) private var isEnabled
  @State private var hovered = false
  let configuration: ButtonStyleConfiguration
  let variant: NxButtonVariant
  let size: NxButtonSize
  let iconOnly: Bool

  private var link: Bool { variant == .link }

  /// With an icon alone the button is a square. A `link` is otherwise as tall
  /// as its label.
  private var minHeight: CGFloat {
    link && !iconOnly ? NxTokens.Typography.LabelDefault.lineHeight : size.minHeight
  }

  var body: some View {
    let colors = variant.colors.colors(
      enabled: isEnabled, hovered: hovered, pressed: configuration.isPressed)
    let shape = RoundedRectangle(cornerRadius: NxTokens.Radius.base)
    configuration.label
      .font(NxTokens.Typography.LabelDefault.font)
      .tracking(NxTokens.Typography.LabelDefault.tracking)
      .foregroundStyle(colors.foreground)
      .underline(link && hovered && isEnabled)
      .lineLimit(1)
      .padding(.horizontal, link || iconOnly ? 0 : size.padding)
      .frame(minWidth: iconOnly ? minHeight : nil, minHeight: minHeight)
      .watchWidth(fills: !link && !iconOnly)
      .background(colors.background ?? .clear, in: shape)
      .overlay {
        if !link {
          shape.strokeBorder(
            colors.border ?? .clear,
            style: StrokeStyle(
              lineWidth: NxTokens.BorderWidth.default, dash: variant == .dashed ? [4, 2] : []))
        }
      }
      .contentShape(shape)
      .systemHighlight(shape)
      .scaleEffect(configuration.isPressed && !link ? 0.96 : 1)
      .animation(.easeOut(duration: 0.1), value: configuration.isPressed)
      .animation(.easeOut(duration: 0.1), value: hovered)
      .trackPointerHover($hovered)
  }
}

/// Triggers an action. Disable it with `.disabled(_:)`.
public struct NxButton: View {
  let title: Text
  let variant: NxButtonVariant
  let size: NxButtonSize
  let loading: Bool
  let icon: Image?
  let startIcon: Image?
  let endIcon: Image?
  let action: () -> Void

  /// - Parameters:
  ///   - loading: Disables the button and shows `...` in place of its content.
  ///   - icon: Shows only this icon, in a square button. VoiceOver still reads
  ///     `title`, and `startIcon` and `endIcon` don't show.
  ///   - startIcon: Decorative icon before the label.
  ///   - endIcon: Decorative icon after the label.
  public init(
    _ title: Text,
    variant: NxButtonVariant = .default,
    size: NxButtonSize = .default,
    loading: Bool = false,
    icon: Image? = nil,
    startIcon: Image? = nil,
    endIcon: Image? = nil,
    action: @escaping () -> Void
  ) {
    self.title = title
    self.variant = variant
    self.size = size
    self.loading = loading
    self.icon = icon
    self.startIcon = startIcon
    self.endIcon = endIcon
    self.action = action
  }

  public var body: some View {
    ButtonPrimitive.Root(loading: loading, icon: icon.map(sized), action: action) {
      HStack(spacing: 8) {
        if let startIcon {
          ButtonPrimitive.StartIcon { sized(startIcon) }
        }
        ButtonPrimitive.Label { title }
        if let endIcon {
          ButtonPrimitive.EndIcon { sized(endIcon) }
        }
      }
      .overlay {
        ButtonPrimitive.LoadingIndicator { Text(verbatim: "...").fixedSize() }
      }
    }
    .buttonStyle(NxButtonStyle(variant: variant, size: size, iconOnly: icon != nil))
    // Apple TV clips the button to this shape, not to the style's own.
    .buttonBorderShape(.roundedRectangle(radius: NxTokens.Radius.base))
  }

  /// Fits an SF Symbol or any other image to the icon size.
  private func sized(_ image: Image) -> some View {
    image
      .resizable()
      .scaledToFit()
      .frame(width: NxTokens.Icon.size, height: NxTokens.Icon.size)
  }
}
