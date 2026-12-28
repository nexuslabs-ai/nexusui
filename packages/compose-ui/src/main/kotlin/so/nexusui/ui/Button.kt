package so.nexusui.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import so.nexusui.ButtonEndIcon
import so.nexusui.ButtonLabel
import so.nexusui.ButtonLoadingIndicator
import so.nexusui.ButtonRoot
import so.nexusui.ButtonStartIcon

enum class NxButtonVariant { Default, Secondary, Error, Destructive, Outline, Dashed, Ghost, Link }

enum class NxButtonSize(val minHeight: Dp, val padding: Dp) {
    Sm(32.dp, 10.dp),
    Default(40.dp, 12.dp),
    Lg(48.dp, 14.dp),
}

/** A button's colours in each state. Transparent means the variant draws none. */
@Immutable
class NxButtonColors(
    val container: Color,
    val content: Color,
    val border: Color = Color.Transparent,
    val hoveredContainer: Color = container,
    val pressedContainer: Color = container,
    val disabledContainer: Color,
    val disabledContent: Color,
    val disabledBorder: Color = Color.Transparent,
)

object NxButtonDefaults {
    private val token = NxTokens.Color

    fun colors(variant: NxButtonVariant): NxButtonColors =
        when (variant) {
            NxButtonVariant.Default ->
                NxButtonColors(
                    container = token.primaryBackground,
                    content = token.primaryForeground,
                    hoveredContainer = token.primaryBackgroundHover,
                    pressedContainer = token.primaryBackgroundActive,
                    disabledContainer = token.primaryDisabled,
                    disabledContent = token.primaryForeground,
                )
            NxButtonVariant.Secondary ->
                NxButtonColors(
                    container = token.secondaryBackground,
                    content = token.secondaryForeground,
                    hoveredContainer = token.secondaryBackgroundHover,
                    pressedContainer = token.secondaryBackgroundActive,
                    disabledContainer = token.secondaryDisabled,
                    disabledContent = token.disabledForeground,
                )
            NxButtonVariant.Error ->
                NxButtonColors(
                    container = Color.Transparent,
                    content = token.errorSubtleForeground,
                    hoveredContainer = token.errorSubtleHover,
                    pressedContainer = token.errorSubtleActive,
                    disabledContainer = Color.Transparent,
                    disabledContent = token.disabledForeground,
                )
            NxButtonVariant.Destructive ->
                NxButtonColors(
                    container = token.errorBackground,
                    content = token.errorForeground,
                    hoveredContainer = token.errorBackgroundHover,
                    pressedContainer = token.errorBackgroundActive,
                    disabledContainer = token.errorDisabled,
                    disabledContent = token.errorForeground,
                )
            NxButtonVariant.Outline ->
                NxButtonColors(
                    container = token.container,
                    content = token.foreground,
                    border = token.borderDefault,
                    hoveredContainer = token.containerHover,
                    pressedContainer = token.containerActive,
                    disabledContainer = token.secondaryDisabled,
                    disabledContent = token.disabledForeground,
                    disabledBorder = token.borderDisabled,
                )
            NxButtonVariant.Dashed ->
                NxButtonColors(
                    container = token.container,
                    content = token.foreground,
                    border = token.borderDefault,
                    hoveredContainer = token.containerHover,
                    pressedContainer = token.containerActive,
                    disabledContainer = token.disabled,
                    disabledContent = token.disabledForeground,
                    disabledBorder = token.borderDisabled,
                )
            NxButtonVariant.Ghost ->
                NxButtonColors(
                    container = Color.Transparent,
                    content = token.foreground,
                    hoveredContainer = token.containerHover,
                    pressedContainer = token.containerActive,
                    disabledContainer = Color.Transparent,
                    disabledContent = token.disabledForeground,
                )
            NxButtonVariant.Link ->
                NxButtonColors(
                    container = Color.Transparent,
                    content = token.primarySubtleForeground,
                    disabledContainer = Color.Transparent,
                    disabledContent = token.disabledForeground,
                )
        }
}

/**
 * Triggers an action. Icons draw in the button's colour and size.
 *
 * @param loading Disables the button and shows `...` in place of its content.
 * @param icon Shows only this icon, in a square button. Screen readers still
 *   read [label], and [startIcon] and [endIcon] don't show.
 * @param startIcon Decorative icon before the label.
 * @param endIcon Decorative icon after the label.
 */
@Composable
fun NxButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    variant: NxButtonVariant = NxButtonVariant.Default,
    size: NxButtonSize = NxButtonSize.Default,
    loading: Boolean = false,
    icon: Painter? = null,
    startIcon: Painter? = null,
    endIcon: Painter? = null,
) {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val hovered by interactionSource.collectIsHoveredAsState()
    val focused by interactionSource.collectIsFocusedAsState()
    val focusVisible = focused && LocalInputModeManager.current.inputMode == InputMode.Keyboard
    val colors = NxButtonDefaults.colors(variant)
    val active = enabled && !loading
    val link = variant == NxButtonVariant.Link
    val iconOnly = icon != null
    val shape = RoundedCornerShape(NxTokens.Radius.base)

    val container by animateColorAsState(
        when {
            !active -> colors.disabledContainer
            pressed -> colors.pressedContainer
            hovered -> colors.hoveredContainer
            else -> colors.container
        },
        tween(100),
    )
    val content = if (active) colors.content else colors.disabledContent
    val border = if (active) colors.border else colors.disabledBorder
    val scale by animateFloatAsState(if (pressed && !link) 0.96f else 1f, tween(100))
    val textStyle =
        NxTokens.Typography.labelDefault.copy(
            color = content,
            textDecoration = if (link && hovered && active) TextDecoration.Underline else null,
        )

    ButtonRoot(
        onClick = onClick,
        enabled = enabled,
        loading = loading,
        icon = icon?.let { { TintedIcon(it, content) } },
        interactionSource = interactionSource,
        modifier =
            modifier
                .graphicsLayer {
                    scaleX = scale
                    scaleY = scale
                }
                .focusRing(focusVisible, NxTokens.Radius.base)
                .defaultMinSize(
                    minWidth = if (iconOnly) size.minHeight else Dp.Unspecified,
                    minHeight = if (link && !iconOnly) Dp.Unspecified else size.minHeight,
                )
                .clip(shape)
                .background(container)
                .borderStroke(border, dashed = variant == NxButtonVariant.Dashed)
                .padding(horizontal = if (link || iconOnly) 0.dp else size.padding),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (startIcon != null) ButtonStartIcon { TintedIcon(startIcon, content) }
            ButtonLabel { BasicText(label, style = textStyle, maxLines = 1) }
            if (endIcon != null) ButtonEndIcon { TintedIcon(endIcon, content) }
        }
        // Centred over the label without changing the button's size.
        ButtonLoadingIndicator(Modifier.matchParentSize().wrapContentSize(unbounded = true)) {
            BasicText("...", style = textStyle)
        }
    }
}

@Composable
private fun TintedIcon(painter: Painter, color: Color) {
    Image(
        painter = painter,
        contentDescription = null,
        modifier = Modifier.size(NxTokens.Icon.size),
        colorFilter = ColorFilter.tint(color),
    )
}

/** The border, inside the bounds, solid or dashed. */
private fun Modifier.borderStroke(color: Color, dashed: Boolean) =
    drawBehind {
        val width = NxTokens.BorderWidth.default.toPx()
        val radius = NxTokens.Radius.base.toPx() - width / 2
        drawRoundRect(
            color = color,
            topLeft = Offset(width / 2, width / 2),
            size = Size(size.width - width, size.height - width),
            cornerRadius = CornerRadius(radius),
            style =
                Stroke(
                    width = width,
                    pathEffect = if (dashed) PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 2.dp.toPx())) else null,
                ),
        )
    }

/** A `focus-default` ring outside the bounds, with a gap that shows the surface beneath. */
private fun Modifier.focusRing(visible: Boolean, radius: Dp) =
    drawBehind {
        if (!visible) return@drawBehind
        val width = 2.dp.toPx()
        val gap = 2.dp.toPx()
        val outset = gap + width / 2
        drawRoundRect(
            color = NxTokens.Color.focusDefault,
            topLeft = Offset(-outset, -outset),
            size = Size(size.width + outset * 2, size.height + outset * 2),
            cornerRadius = CornerRadius(radius.toPx() + outset),
            style = Stroke(width),
        )
    }
