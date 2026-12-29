package so.nexusui

import androidx.compose.foundation.Indication
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.layout.layout
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp

/** [iconOnly] means the root has an icon, so it shows alone. */
private data class ButtonContext(val loading: Boolean, val iconOnly: Boolean)

private val LocalButton =
    compositionLocalOf<ButtonContext> { error("Button's parts must be inside ButtonRoot.") }

/**
 * The pressable element, named by its [ButtonLabel].
 *
 * @param loading Shows the action is in progress. Also disables the button.
 * @param icon Shows this icon alone. The label becomes a name only screen
 *   readers read, and the start and end icons don't show.
 */
@Composable
fun ButtonRoot(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    icon: (@Composable () -> Unit)? = null,
    interactionSource: MutableInteractionSource? = null,
    indication: Indication? = null,
    content: @Composable BoxScope.() -> Unit,
) {
    // Compose has no busy state, so a loading button says it as its state description.
    val busy = stringResource(R.string.nexusui_busy)
    CompositionLocalProvider(LocalButton provides ButtonContext(loading, iconOnly = icon != null)) {
        Box(
            modifier =
                modifier
                    .clickable(
                        interactionSource = interactionSource,
                        indication = indication,
                        enabled = enabled && !loading,
                        role = Role.Button,
                        onClick = onClick,
                    )
                    .semantics { if (loading) stateDescription = busy },
            contentAlignment = Alignment.Center,
        ) {
            if (icon != null && !loading) Box(Modifier.clearAndSetSemantics {}) { icon() }
            content()
        }
    }
}

/**
 * A decorative icon before the label. Hidden from screen readers, and removed
 * while loading or when the root has an icon.
 */
@Composable
fun ButtonStartIcon(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val (loading, iconOnly) = LocalButton.current
    if (loading || iconOnly) return
    Box(modifier.clearAndSetSemantics {}) { content() }
}

/**
 * A decorative icon after the label. Hidden from screen readers, and removed
 * while loading or when the root has an icon.
 */
@Composable
fun ButtonEndIcon(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val (loading, iconOnly) = LocalButton.current
    if (loading || iconOnly) return
    Box(modifier.clearAndSetSemantics {}) { content() }
}

/** Draws nothing. Screen readers still read it, but skip text at zero alpha. */
private val undrawn = Modifier.drawWithContent {}

/**
 * Takes no space, and shrinks into the middle of the button. Screen readers still
 * read it, but skip text sized to zero or covered by whatever is beside the button.
 */
private val noSpace =
    Modifier.layout { measurable, _ ->
        val placeable = measurable.measure(Constraints())
        val side = 16.dp.toPx()
        layout(0, 0) {
            placeable.placeWithLayer(-placeable.width / 2, -placeable.height / 2) {
                scaleX = minOf(1f, side / placeable.width)
                scaleY = minOf(1f, side / placeable.height)
            }
        }
    }

/**
 * The button's text, and always its name. When the root has an icon it is a
 * hidden name; while loading it keeps its place but isn't shown.
 */
@Composable
fun ButtonLabel(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val (loading, iconOnly) = LocalButton.current
    val display =
        when {
            iconOnly -> noSpace.then(undrawn)
            loading -> undrawn
            else -> Modifier
        }
    Box(modifier.then(display)) { content() }
}

/**
 * Shows the action is in progress. Present only while loading, and hidden
 * from screen readers.
 */
@Composable
fun ButtonLoadingIndicator(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    if (!LocalButton.current.loading) return
    Box(modifier.clearAndSetSemantics {}, contentAlignment = Alignment.Center) { content() }
}
