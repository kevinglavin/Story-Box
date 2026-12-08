package com.example

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import org.json.JSONArray

/**
 * Bridges WebView haptic requests from StoryBoxFeedback to the Android Vibrator service
 * so key seat and latch detent pulses work reliably on Android devices.
 */
class StoryBoxHapticsBridge(context: Context) {
  private val vibrator: Vibrator? =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
      manager?.defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

  @JavascriptInterface
  fun isSupported(): Boolean = vibrator?.hasVibrator() == true

  @JavascriptInterface
  fun vibrate(patternJson: String): Boolean {
    val activeVibrator = vibrator ?: return false
    if (!activeVibrator.hasVibrator()) return false
    val timings = parseTimings(patternJson) ?: return false
    return try {
      if (timings.size == 1) {
        val duration = timings[0]
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          activeVibrator.vibrate(
            VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE)
          )
        } else {
          @Suppress("DEPRECATION")
          activeVibrator.vibrate(duration)
        }
      } else {
        // Web Vibration API starts immediately with a vibrate pulse, while Android
        // createWaveform expects an initial delay entry at index 0.
        val waveform = LongArray(timings.size + 1)
        waveform[0] = 0L
        for (i in timings.indices) {
          waveform[i + 1] = timings[i]
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          activeVibrator.vibrate(VibrationEffect.createWaveform(waveform, -1))
        } else {
          @Suppress("DEPRECATION")
          activeVibrator.vibrate(waveform, -1)
        }
      }
      true
    } catch (_: SecurityException) {
      false
    } catch (_: IllegalArgumentException) {
      false
    }
  }

  @JavascriptInterface
  fun cancel() {
    try {
      vibrator?.cancel()
    } catch (_: SecurityException) {
      // Ignore if vibration permission is revoked or unavailable.
    }
  }

  internal fun parseTimings(patternJson: String): LongArray? {
    return try {
      val array = JSONArray(patternJson)
      if (array.length() == 0 || array.length() > MAX_PATTERN_SEGMENTS) return null
      val result = LongArray(array.length())
      for (i in 0 until array.length()) {
        val value = array.optLong(i, -1L)
        if (value <= 0L || value > MAX_SEGMENT_MS) return null
        result[i] = value
      }
      result
    } catch (_: Exception) {
      null
    }
  }

  companion object {
    private const val MAX_PATTERN_SEGMENTS = 12
    private const val MAX_SEGMENT_MS = 10_000L
  }
}
