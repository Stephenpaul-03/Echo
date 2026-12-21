package expo.modules.nowplaying

import android.app.Activity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

/** Android owns the temporary edge-swipe reveal and dismissal animations. */
internal class ImmersiveWindow {
  private var enabled = false
  private var darkIcons = false

  fun set(activity: Activity?, enabled: Boolean, darkIcons: Boolean): Boolean {
    this.enabled = enabled
    this.darkIcons = darkIcons
    return apply(activity)
  }

  fun apply(activity: Activity?): Boolean {
    val window = activity?.window ?: return false
    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.isAppearanceLightStatusBars = darkIcons
    controller.isAppearanceLightNavigationBars = darkIcons
    controller.systemBarsBehavior = if (enabled)
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    else WindowInsetsControllerCompat.BEHAVIOR_DEFAULT
    if (enabled) controller.hide(WindowInsetsCompat.Type.systemBars())
    else controller.show(WindowInsetsCompat.Type.systemBars())
    return true
  }
}
