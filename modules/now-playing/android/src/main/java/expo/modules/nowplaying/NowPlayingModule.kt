package expo.modules.nowplaying

import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NowPlayingModule : Module() {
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
    Events("onTrackUpdate", "onNoSession", "onDisconnected", "onVolumeChanged")

    OnStartObserving("onTrackUpdate") {
      SessionRepository.main.post { ensureSessions(); SessionRepository.refresh() }
    }
    OnStopObserving("onTrackUpdate") {
      SessionRepository.main.post { stopObserving() }
    }
    OnDestroy {
      SessionRepository.main.post { stopObserving() }
    }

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
