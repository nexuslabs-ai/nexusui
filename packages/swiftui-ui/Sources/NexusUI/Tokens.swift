// Generated from packages/tokens/tokens.json by `pnpm --filter @nexusui-so/tokens generate`.
import SwiftUI

public enum NxTokens {
  public enum Color {
    public static let foreground = SwiftUI.Color(.displayP3, red: 0.0353, green: 0.0353, blue: 0.0425, opacity: 1)
    public static let container = SwiftUI.Color(.displayP3, red: 1, green: 1, blue: 1, opacity: 1)
    public static let containerHover = SwiftUI.Color(.displayP3, red: 0.9745, green: 0.9746, blue: 0.98, opacity: 1)
    public static let containerActive = SwiftUI.Color(.displayP3, red: 0.9544, green: 0.9544, blue: 0.9598, opacity: 1)
    public static let disabled = SwiftUI.Color(.displayP3, red: 0.9544, green: 0.9544, blue: 0.9598, opacity: 1)
    public static let disabledForeground = SwiftUI.Color(.displayP3, red: 0.4668, green: 0.4669, blue: 0.4773, opacity: 1)
    public static let borderDefault = SwiftUI.Color(.displayP3, red: 0.0392, green: 0.0392, blue: 0.0392, opacity: 0.0884)
    public static let borderDisabled = SwiftUI.Color(.displayP3, red: 0.0392, green: 0.0392, blue: 0.0392, opacity: 0.0884)
    public static let focusDefault = SwiftUI.Color(.displayP3, red: 0.2685, green: 0.2685, blue: 0.2685, opacity: 1)
    public static let primaryBackground = SwiftUI.Color(.displayP3, red: 0.0392, green: 0.0392, blue: 0.0392, opacity: 1)
    public static let primaryBackgroundHover = SwiftUI.Color(.displayP3, red: 0.0923, green: 0.0923, blue: 0.0923, opacity: 1)
    public static let primaryBackgroundActive = SwiftUI.Color(.displayP3, red: 0.0212, green: 0.0212, blue: 0.0212, opacity: 1)
    public static let primaryForeground = SwiftUI.Color(.displayP3, red: 1, green: 1, blue: 1, opacity: 1)
    public static let primaryDisabled = SwiftUI.Color(.displayP3, red: 0.6998, green: 0.6998, blue: 0.6998, opacity: 1)
    public static let primarySubtleForeground = SwiftUI.Color(.displayP3, red: 0.2685, green: 0.2685, blue: 0.2685, opacity: 1)
    public static let secondaryBackground = SwiftUI.Color(.displayP3, red: 0.928, green: 0.928, blue: 0.928, opacity: 1)
    public static let secondaryBackgroundHover = SwiftUI.Color(.displayP3, red: 0.8314, green: 0.8314, blue: 0.8314, opacity: 1)
    public static let secondaryBackgroundActive = SwiftUI.Color(.displayP3, red: 0.6998, green: 0.6998, blue: 0.6998, opacity: 1)
    public static let secondaryForeground = SwiftUI.Color(.displayP3, red: 0, green: 0, blue: 0, opacity: 1)
    public static let secondaryDisabled = SwiftUI.Color(.displayP3, red: 0.9803, green: 0.9803, blue: 0.9803, opacity: 1)
    public static let errorBackground = SwiftUI.Color(.displayP3, red: 0.8393, green: 0.1097, blue: 0.1015, opacity: 1)
    public static let errorBackgroundHover = SwiftUI.Color(.displayP3, red: 0.7022, green: 0.0841, blue: 0.0768, opacity: 1)
    public static let errorBackgroundActive = SwiftUI.Color(.displayP3, red: 0.5464, green: 0.0556, blue: 0.0463, opacity: 1)
    public static let errorForeground = SwiftUI.Color(.displayP3, red: 1, green: 1, blue: 1, opacity: 1)
    public static let errorDisabled = SwiftUI.Color(.displayP3, red: 0.9888, green: 0.6379, blue: 0.5796, opacity: 1)
    public static let errorSubtleForeground = SwiftUI.Color(.displayP3, red: 0.5195, green: 0.0004, blue: 0.0176, opacity: 1)
    public static let errorSubtleHover = SwiftUI.Color(.displayP3, red: 0.996, green: 0.8852, blue: 0.8651, opacity: 1)
    public static let errorSubtleActive = SwiftUI.Color(.displayP3, red: 0.993, green: 0.7905, blue: 0.7552, opacity: 1)
  }

  public enum Radius {
    public static let base: CGFloat = 4
  }

  public enum BorderWidth {
    public static let `default`: CGFloat = 1
  }

  public enum Icon {
    public static let size: CGFloat = 16
    public static let strokeWidth: CGFloat = 1.5
  }

  public enum Typography {
    public enum LabelDefault {
      public static let font = Font.system(size: 14, weight: .medium)
      public static let tracking: CGFloat = 0
      public static let lineHeight: CGFloat = 20
    }
  }
}
