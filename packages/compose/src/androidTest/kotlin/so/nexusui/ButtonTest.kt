package so.nexusui

import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Rule
import org.junit.Test

private val background = Swatch.Cyan
private val disk = Swatch.Red
private val label = Swatch.Blue
private val arrow = Swatch.Green
private val star = Swatch.Magenta
private val spinner = Swatch.Yellow

@Composable
private fun SaveButton(loading: Boolean, icon: Swatch? = null, onClick: () -> Unit = {}) {
    ButtonRoot(
        onClick = onClick,
        modifier = Modifier.background(background.color),
        loading = loading,
        icon = icon?.let { { Block(it, 20.dp, Modifier.padding(10.dp)) } },
    ) {
        Row(Modifier.padding(10.dp)) {
            ButtonStartIcon { Block(disk, 20.dp) }
            ButtonLabel { Block(label, 60.dp) }
            ButtonEndIcon { Block(arrow, 20.dp) }
        }
        ButtonLoadingIndicator { Block(spinner, 10.dp) }
    }
}

private val idle = Swatch.Blue
private val pressed = Swatch.Green

/** A design system's own button, with a colour for when it is pressed. */
@Composable
private fun BrandButton() {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    ButtonRoot(
        onClick = {},
        modifier = Modifier.size(80.dp, 30.dp).background((if (isPressed) pressed else idle).color),
        interactionSource = interactionSource,
    ) {
        ButtonLabel { BasicText("Save") }
    }
}

class ButtonTest {
    @get:Rule val rule = createComposeRule()

    private val button = rule.onNode(hasClickAction())

    @Test
    fun savingAFormSendsItOnceHoweverOftenSaveIsPressedThenSaveWorksAgain() {
        val idle = mapOf(background to 120, disk to 20, label to 60, arrow to 20)
        // The spinner replaces what was showing, and the label keeps its place.
        val saving = mapOf(background to 80, spinner to 10)

        var loading by mutableStateOf(false)
        var timesSent by mutableIntStateOf(0)
        rule.setContent {
            SaveButton(loading) {
                timesSent++
                loading = true
            }
        }
        assertEquals(idle, button.widths())

        button.performClick()
        assertEquals(saving, button.widths())
        button.performClick()

        loading = false
        assertEquals(idle, button.widths())
        assertEquals(1, timesSent)

        button.performClick()
        rule.runOnIdle { assertEquals(2, timesSent) }
    }

    @Test
    fun anIconButtonShowsItsIconAloneThenOnlyTheSpinner() {
        var loading by mutableStateOf(false)
        rule.setContent { SaveButton(loading, icon = star) }
        assertEquals(mapOf(background to 40, star to 20), button.widths())

        loading = true
        assertEquals(mapOf(background to 20, spinner to 10), button.widths())
    }

    @Test
    fun aDesignSystemsOwnButtonShowsWhenItIsPressed() {
        rule.setContent { BrandButton() }
        assertEquals(mapOf(idle to 80), button.widths())

        button.performTouchInput { down(center) }
        assertEquals(mapOf(pressed to 80), button.widths())

        button.performTouchInput { up() }
        assertEquals(mapOf(idle to 80), button.widths())
    }

    @Test
    fun aPartOutsideTheRootSaysWhereItBelongs() {
        val error =
            assertThrows(IllegalStateException::class.java) {
                rule.setContent { ButtonLabel { BasicText("Save") } }
            }
        assertEquals("Button's parts must be inside ButtonRoot.", error.message)
    }
}
