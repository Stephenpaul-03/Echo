package expo.modules.nowplaying

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SpectrumBandsTest {
  @Test fun silenceProducesEmptyBands() {
    assertEquals(List(SpectrumBands.COUNT) { 0.0 }, SpectrumBands.fromFft(ByteArray(1024), 44100000))
  }

  @Test fun genuineFftPeaksLightOnlyMatchingBands() {
    val fft = ByteArray(1024)
    fft[2 * 24] = 80
    val bands = SpectrumBands.fromFft(fft, 44100000)
    assertEquals(SpectrumBands.COUNT, bands.size)
    assertTrue(bands.any { it > 0.5 })
    assertTrue(bands.any { it == 0.0 })
    assertTrue(bands.all { it in 0.0..1.0 })
  }
}
