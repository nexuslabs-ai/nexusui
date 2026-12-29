package so.nexusui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test

/** An icon with a name of its own, which nobody should hear. */
@Composable
private fun NamedIcon(name: String) {
    Box(Modifier.size(20.dp).semantics { contentDescription = name })
}

@Composable
private fun DraftsButton(name: String, enabled: Boolean, loading: Boolean, icon: String? = null) {
    ButtonRoot(
        onClick = {},
        modifier = Modifier.size(width = if (icon == null) 160.dp else 40.dp, height = 40.dp),
        enabled = enabled,
        loading = loading,
        icon = icon?.let { { NamedIcon(it) } },
    ) {
        Row {
            ButtonStartIcon { NamedIcon("start icon") }
            ButtonLabel {
                Row {
                    BasicText(name)
                    BasicText("3 drafts")
                }
            }
            ButtonEndIcon { NamedIcon("end icon") }
        }
        ButtonLoadingIndicator { NamedIcon("spinner") }
    }
}

class ButtonAccessibilityTest {
    @get:Rule val rule = createComposeRule()

    @Test
    fun aScreenReaderUserHearsTheNameOfEachToolbarButtonAndWhenItIsOffOrBusy() {
        var enabled by mutableStateOf(true)
        var loading by mutableStateOf(false)
        rule.setContent {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopEnd) {
                Row {
                    DraftsButton("Send", enabled, loading)
                    DraftsButton("Share with your team", enabled, loading, icon = "arrow")
                    DraftsButton("Delete for everyone", enabled, loading, icon = "bin")
                }
            }
        }
        val toolbar =
            listOf("Send", "Share with your team", "Delete for everyone").map {
                Element("$it, 3 drafts", isButton = true)
            }
        rule.expectElements(toolbar)

        enabled = false
        rule.expectElements(toolbar.map { it.copy(isDisabled = true) })

        enabled = true
        loading = true
        rule.expectElements(toolbar.map { it.copy(isDisabled = true, state = "Busy") })
    }
}
