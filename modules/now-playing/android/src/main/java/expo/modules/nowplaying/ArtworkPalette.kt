package expo.modules.nowplaying

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import java.util.Locale
import kotlin.math.max
import kotlin.math.min

/** Reads only the immutable artwork produced by our own media-session cache. */
internal object ArtworkPalette {
  fun colors(context: Context, artwork: String): List<String> {
    val uri = Uri.parse(artwork)
    if (uri.scheme != "content" || uri.authority != "${context.packageName}.nowplaying.artwork") return emptyList()
    return runCatching {
      val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
      var sample = 1
      while (max(bounds.outWidth, bounds.outHeight) / sample > 128) sample *= 2
      val options = BitmapFactory.Options().apply { inSampleSize = sample; inPreferredConfig = Bitmap.Config.ARGB_8888 }
      val bitmap = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, options) }
        ?: return emptyList()
      try {
        val pixels = IntArray(bitmap.width * bitmap.height)
        bitmap.getPixels(pixels, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)
        palette(pixels)
      } finally { bitmap.recycle() }
    }.getOrDefault(emptyList())
  }

  // Quantized bins retain actual artwork colors while downweighting near-white/black borders.
  internal fun palette(pixels: IntArray): List<String> {
    data class Bin(var count: Int = 0, var red: Long = 0, var green: Long = 0, var blue: Long = 0)
    data class Candidate(val red: Int, val green: Int, val blue: Int, val score: Double)
    val bins = HashMap<Int, Bin>()
    for (pixel in pixels) {
      if ((pixel ushr 24) < 160) continue
      val r = (pixel ushr 16) and 255
      val g = (pixel ushr 8) and 255
      val b = pixel and 255
      val key = ((r shr 5) shl 6) or ((g shr 5) shl 3) or (b shr 5)
      val bin = bins.getOrPut(key) { Bin() }
      bin.count++; bin.red += r; bin.green += g; bin.blue += b
    }
    val candidates = bins.values.map { bin ->
      val r = (bin.red / bin.count).toInt(); val g = (bin.green / bin.count).toInt(); val b = (bin.blue / bin.count).toInt()
      val high = max(r, max(g, b)); val low = min(r, min(g, b))
      val saturation = (high - low) / 255.0
      val weight = if (high < 24 || low > 235) .30 else .60 + saturation
      Candidate(r, g, b, bin.count * weight)
    }.sortedByDescending { it.score }
    val selected = mutableListOf<Candidate>()
    for (candidate in candidates) {
      if (selected.all { c ->
          val dr = c.red - candidate.red; val dg = c.green - candidate.green; val db = c.blue - candidate.blue
          dr * dr + dg * dg + db * db > 45 * 45
        }) selected.add(candidate)
      if (selected.size == 3) break
    }
    return selected.map { String.format(Locale.US, "#%02x%02x%02x", it.red, it.green, it.blue) }
  }
}
