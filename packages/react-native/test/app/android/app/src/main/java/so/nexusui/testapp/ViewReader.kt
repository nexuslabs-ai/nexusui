package so.nexusui.testapp

import android.view.View
import android.view.ViewGroup
import android.view.inspector.WindowInspector
import com.facebook.react.R
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ViewManager

/** Reads what a person can see, and what Android gives a screen reader. See `test/view.ts`. */
class ViewReader(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
    override fun getName() = "ViewReader"

    @ReactMethod
    fun read(testID: String, promise: Promise) {
        UiThreadUtil.runOnUiThread {
            val view = WindowInspector.getGlobalWindowViews().firstNotNullOfOrNull { find(testID, it) }
            promise.resolve(view?.let(::describe))
        }
    }

    private fun find(testID: String, view: View): View? {
        if (view.getTag(R.id.react_test_id) == testID) return view
        if (view !is ViewGroup) return null
        return (0 until view.childCount).firstNotNullOfOrNull { find(testID, view.getChildAt(it)) }
    }

    private fun describe(view: View) =
        Arguments.createMap().apply {
            val node = view.createAccessibilityNodeInfo()
            val description = (node.contentDescription ?: node.text ?: "").toString()
            // React Native reports busy at the end of the description.
            val busy = view.context.getString(R.string.state_busy_description)

            putBoolean("visible", isVisible(view))
            putBoolean("reachable", node.isImportantForAccessibility)
            putString("name", description.removeSuffix(busy).removeSuffix(", "))
            putBoolean("button", node.className == "android.widget.Button")
            putBoolean("disabled", !node.isEnabled)
            putBoolean("busy", description.endsWith(busy))
            putBoolean("focusable", isKeyboardFocusable(view))
        }

    /** Asks Android for the views a keyboard can move to, as pressing Tab does. */
    private fun isKeyboardFocusable(view: View): Boolean {
        val focusables = ArrayList<View>()
        view.addFocusables(focusables, View.FOCUS_FORWARD, View.FOCUSABLES_ALL)
        return view in focusables
    }

    private fun isVisible(view: View): Boolean {
        if (!view.isShown) return false
        return generateSequence(view) { it.parent as? View }.all { it.alpha > 0 }
    }
}

class ViewReaderPackage : ReactPackage {
    override fun createNativeModules(context: ReactApplicationContext) = listOf(ViewReader(context))

    override fun createViewManagers(context: ReactApplicationContext) =
        emptyList<ViewManager<*, *>>()
}
