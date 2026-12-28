// Generated from packages/tokens/tokens.json by `pnpm --filter @nexusui-so/tokens generate`.
package so.nexusui.ui

import androidx.compose.ui.graphics.colorspace.ColorSpaces
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.graphics.Color as ComposeColor

object NxTokens {
    object Color {
        val foreground = ComposeColor(0.0353f, 0.0353f, 0.0425f, 1f, ColorSpaces.DisplayP3)
        val container = ComposeColor(1f, 1f, 1f, 1f, ColorSpaces.DisplayP3)
        val containerHover = ComposeColor(0.9745f, 0.9746f, 0.98f, 1f, ColorSpaces.DisplayP3)
        val containerActive = ComposeColor(0.9544f, 0.9544f, 0.9598f, 1f, ColorSpaces.DisplayP3)
        val disabled = ComposeColor(0.9544f, 0.9544f, 0.9598f, 1f, ColorSpaces.DisplayP3)
        val disabledForeground = ComposeColor(0.4668f, 0.4669f, 0.4773f, 1f, ColorSpaces.DisplayP3)
        val borderDefault = ComposeColor(0.0392f, 0.0392f, 0.0392f, 0.0884f, ColorSpaces.DisplayP3)
        val borderDisabled = ComposeColor(0.0392f, 0.0392f, 0.0392f, 0.0884f, ColorSpaces.DisplayP3)
        val focusDefault = ComposeColor(0.2685f, 0.2685f, 0.2685f, 1f, ColorSpaces.DisplayP3)
        val primaryBackground = ComposeColor(0.0392f, 0.0392f, 0.0392f, 1f, ColorSpaces.DisplayP3)
        val primaryBackgroundHover = ComposeColor(0.0923f, 0.0923f, 0.0923f, 1f, ColorSpaces.DisplayP3)
        val primaryBackgroundActive = ComposeColor(0.0212f, 0.0212f, 0.0212f, 1f, ColorSpaces.DisplayP3)
        val primaryForeground = ComposeColor(1f, 1f, 1f, 1f, ColorSpaces.DisplayP3)
        val primaryDisabled = ComposeColor(0.6998f, 0.6998f, 0.6998f, 1f, ColorSpaces.DisplayP3)
        val primarySubtleForeground = ComposeColor(0.2685f, 0.2685f, 0.2685f, 1f, ColorSpaces.DisplayP3)
        val secondaryBackground = ComposeColor(0.928f, 0.928f, 0.928f, 1f, ColorSpaces.DisplayP3)
        val secondaryBackgroundHover = ComposeColor(0.8314f, 0.8314f, 0.8314f, 1f, ColorSpaces.DisplayP3)
        val secondaryBackgroundActive = ComposeColor(0.6998f, 0.6998f, 0.6998f, 1f, ColorSpaces.DisplayP3)
        val secondaryForeground = ComposeColor(0f, 0f, 0f, 1f, ColorSpaces.DisplayP3)
        val secondaryDisabled = ComposeColor(0.9803f, 0.9803f, 0.9803f, 1f, ColorSpaces.DisplayP3)
        val errorBackground = ComposeColor(0.8393f, 0.1097f, 0.1015f, 1f, ColorSpaces.DisplayP3)
        val errorBackgroundHover = ComposeColor(0.7022f, 0.0841f, 0.0768f, 1f, ColorSpaces.DisplayP3)
        val errorBackgroundActive = ComposeColor(0.5464f, 0.0556f, 0.0463f, 1f, ColorSpaces.DisplayP3)
        val errorForeground = ComposeColor(1f, 1f, 1f, 1f, ColorSpaces.DisplayP3)
        val errorDisabled = ComposeColor(0.9888f, 0.6379f, 0.5796f, 1f, ColorSpaces.DisplayP3)
        val errorSubtleForeground = ComposeColor(0.5195f, 0.0004f, 0.0176f, 1f, ColorSpaces.DisplayP3)
        val errorSubtleHover = ComposeColor(0.996f, 0.8852f, 0.8651f, 1f, ColorSpaces.DisplayP3)
        val errorSubtleActive = ComposeColor(0.993f, 0.7905f, 0.7552f, 1f, ColorSpaces.DisplayP3)
    }

    object Radius {
        val base = 4.dp
    }

    object BorderWidth {
        val default = 1.dp
    }

    object Icon {
        val size = 16.dp
        val strokeWidth = 1.5.dp
    }

    object Typography {
        val labelDefault =
            TextStyle(
                fontSize = 14.sp,
                fontWeight = FontWeight(500),
                letterSpacing = 0.sp,
                lineHeight = 20.sp,
            )
    }
}
