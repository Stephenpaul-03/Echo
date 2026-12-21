package expo.modules.nowplaying

import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.pow

/** Convert Android's signed real/imaginary FFT pairs to log-spaced, normalized bands. */
internal object SpectrumBands {
  const val COUNT = 22

  fun fromFft(fft: ByteArray, sampleRateMilliHz: Int): List<Double> {
    val half = fft.size / 2
    val sampleRate = sampleRateMilliHz / 1000.0
    if (half < 2 || sampleRate <= 0) return List(COUNT) { 0.0 }
    val binWidth = sampleRate / fft.size
    val low = maxOf(45.0, binWidth)
    val high = minOf(16000.0, sampleRate / 2)
    if (high <= low) return List(COUNT) { 0.0 }
    return List(COUNT) { band ->
      val start = low * (high / low).pow(band.toDouble() / COUNT)
      val end = low * (high / low).pow((band + 1.0) / COUNT)
      val first = floor(start / binWidth).toInt().coerceIn(1, half - 1)
      val last = (ceil(end / binWidth).toInt() - 1).coerceIn(first, half - 1)
      var peak = 0.0
      for (i in first..last) {
        val magnitude = hypot(fft[2 * i].toDouble(), fft[2 * i + 1].toDouble())
        peak = maxOf(peak, magnitude)
      }
      // Avoid animating the noise floor. No synthesized or random bands.
      (ln(1 + (peak - 1.5).coerceAtLeast(0.0)) / ln(128.0)).coerceIn(0.0, 1.0)
    }
  }
}
