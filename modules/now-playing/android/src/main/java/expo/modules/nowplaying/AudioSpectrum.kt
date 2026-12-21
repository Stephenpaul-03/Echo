package expo.modules.nowplaying

import android.media.audiofx.Visualizer

/** A visualizer on the Android output mix, only while the Dot Matrix screen is visible. */
internal class AudioSpectrum {
  private var visualizer: Visualizer? = null

  fun start(emit: (List<Double>) -> Unit): Boolean {
    if (visualizer != null) return true
    var candidate: Visualizer? = null
    return try {
      candidate = Visualizer(0)
      val effect = candidate
      val range = Visualizer.getCaptureSizeRange()
      check(effect.setCaptureSize(1024.coerceIn(range[0], range[1])) == Visualizer.SUCCESS)
      check(effect.setDataCaptureListener(object : Visualizer.OnDataCaptureListener {
        override fun onWaveFormDataCapture(v: Visualizer, waveform: ByteArray, samplingRate: Int) = Unit
        override fun onFftDataCapture(v: Visualizer, fft: ByteArray, samplingRate: Int) {
          if (visualizer === v) emit(SpectrumBands.fromFft(fft, samplingRate))
        }
      }, minOf(15000, Visualizer.getMaxCaptureRate()), false, true) == Visualizer.SUCCESS)
      visualizer = effect
      check(effect.setEnabled(true) == Visualizer.SUCCESS)
      true
    } catch (_: Exception) {
      visualizer = null
      runCatching { candidate?.release() }
      false
    }
  }

  fun stop() {
    val effect = visualizer ?: return
    visualizer = null
    runCatching { effect.setEnabled(false) }
    runCatching { effect.release() }
  }
}
