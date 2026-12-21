package expo.modules.nowplaying

import android.Manifest
import android.content.pm.PackageManager
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NowPlayingModule : Module() {
  private val spectrum = AudioSpectrum()
  private val immersiveWindow = ImmersiveWindow()
  private val sessionObserver: (String, Map<String, Any?>) -> Unit = { name, payload ->
    runCatching { sendEvent(name, payload) }
  }

  private fun ensureSessions() {
    val context = requireNotNull(appContext.reactContext)
    SessionRepository.initialize(context.applicationContext)
    SessionRepository.observer = sessionObserver
  }

  private fun stopObserving() {
    if (SessionRepository.observer === sessionObserver) SessionRepository.observer = null
  }

  override fun definition() = ModuleDefinition {
    Name("NowPlaying")
    Events("onTrackUpdate", "onNoSession", "onDisconnected", "onVolumeChanged", "onSpectrum")

    OnStartObserving("onTrackUpdate") {
      SessionRepository.main.post { ensureSessions(); SessionRepository.refresh() }
    }
    OnStopObserving("onTrackUpdate") {
      SessionRepository.main.post { stopObserving() }
    }
    OnDestroy {
      SessionRepository.main.post { stopObserving(); spectrum.stop() }
    }
    OnActivityEntersForeground { SessionRepository.main.post { immersiveWindow.apply(appContext.currentActivity) } }
    OnActivityEntersBackground { SessionRepository.main.post { spectrum.stop() } }
    OnStopObserving("onSpectrum") { SessionRepository.main.post { spectrum.stop() } }

    AsyncFunction("setImmersiveMode") { enabled: Boolean, darkIcons: Boolean ->
      immersiveWindow.set(appContext.currentActivity, enabled, darkIcons)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("artworkColors") { uri: String ->
      val context = requireNotNull(appContext.reactContext).applicationContext
      ArtworkPalette.colors(context, uri)
    }.runOnQueue(Queues.DEFAULT)

    AsyncFunction("startSpectrum") {
      val context = requireNotNull(appContext.reactContext)
      if (context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) false
      else spectrum.start { bands -> runCatching { sendEvent("onSpectrum", mapOf("bands" to bands)) } }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stopSpectrum") { spectrum.stop() }.runOnQueue(Queues.MAIN)

    AsyncFunction("getPermissionStatus") {
      val context = requireNotNull(appContext.reactContext)
      SessionRepository.initialize(context.applicationContext)
      SessionRepository.hasPermission()
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("requestPermission") {
      val context = requireNotNull(appContext.reactContext)
      context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      })
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("refreshSessions") {
      ensureSessions()
      SessionRepository.refresh()
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("getVolume") { sessionId: String? ->
      ensureSessions()
      SessionRepository.volume(sessionId)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("changeVolume") { sessionId: String?, level: Double?, direction: Int ->
      ensureSessions()
      SessionRepository.changeVolume(sessionId, level, direction)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("control") { action: String, sessionId: String, positionMs: Double ->
      ensureSessions()
      SessionRepository.control(action, sessionId, positionMs.toLong())
    }.runOnQueue(Queues.MAIN)
  }
}
