package so.nexusui

import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.test.ComposeTimeoutException
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.unit.Dp
import androidx.test.platform.app.InstrumentationRegistry
import kotlin.math.roundToInt
import org.junit.Assert.assertEquals

/** A solid colour that stands for one part of a component. */
enum class Swatch(val color: Color) {
    Red(Color.Red),
    Green(Color.Green),
    Blue(Color.Blue),
    Cyan(Color.Cyan),
    Magenta(Color.Magenta),
    Yellow(Color.Yellow),
}

@Composable
fun Block(swatch: Swatch, size: Dp, modifier: Modifier = Modifier) {
    Box(modifier.size(size).background(swatch.color))
}

/** How wide each swatch shows, in dp. One that can't be seen isn't listed. */
fun SemanticsNodeInteraction.widths(): Map<Swatch, Int> {
    val density = fetchSemanticsNode().layoutInfo.density.density
    val pixels = captureToImage().toPixelMap()
    val columns = mutableMapOf<Swatch, MutableSet<Int>>()
    for (x in 0 until pixels.width) {
        for (y in 0 until pixels.height) {
            val swatch = Swatch.entries.find { it.color == pixels[x, y] } ?: continue
            columns.getOrPut(swatch) { mutableSetOf() }.add(x)
        }
    }
    return columns.mapValues { (_, xs) -> (xs.size / density).roundToInt() }
}

/** What a screen reader is told about one thing it can stop at. */
data class Element(
    val name: String,
    val state: String? = null,
    val isButton: Boolean = false,
    val isDisabled: Boolean = false,
)

/**
 * Checks everything a screen reader can stop at. It reads what Android gives the
 * screen reader, because Compose's own test tree still lists text that Android drops.
 */
fun ComposeTestRule.expectElements(expected: List<Element>) {
    // Android passes on a change a moment after it shows.
    try {
        waitUntil(timeoutMillis = 5_000) { elements() == expected }
    } catch (_: ComposeTimeoutException) {
        // The check below says what was read instead.
    }
    assertEquals(expected, elements())
}

private fun elements(): List<Element> {
    val automation = InstrumentationRegistry.getInstrumentation().uiAutomation
    automation.clearCache()
    return automation.rootInActiveWindow?.elements().orEmpty()
}

private fun AccessibilityNodeInfo.elements(): List<Element> {
    val inside = children().flatMap { it.elements() }
    if (!isVisibleToUser || !isScreenReaderFocusable) return inside
    val element =
        Element(
            name = words().joinToString(),
            state = stateDescription?.toString(),
            isButton = isButton(),
            isDisabled = !isEnabled,
        )
    return listOf(element) + inside
}

/** Its own words, then those of the parts inside that a screen reader can't stop at. */
private fun AccessibilityNodeInfo.words(): List<String> {
    if (!isVisibleToUser) return emptyList()
    val own = listOfNotNull((contentDescription ?: text)?.toString())
    return own + children().filterNot { it.isScreenReaderFocusable }.flatMap { it.words() }
}

/** Compose puts the role on a node of its own, inside the button. */
private fun AccessibilityNodeInfo.isButton(): Boolean =
    className == "android.widget.Button" || children().any { it.isButton() }

private fun AccessibilityNodeInfo.children() = (0 until childCount).mapNotNull(::getChild)
