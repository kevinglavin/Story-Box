package com.example

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

  @Test
  fun `app name matches Story Box`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val appName = context.getString(R.string.app_name)
    assertEquals("Story Box", appName)
  }

  @Test
  fun `bundled offline story box html preserves core mechanics and living room features`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val html = loadBundledStoryBoxHtml(context)
    assertNotNull("Bundled story-box.html should exist in assets", html)
    val content = html!!

    // Core baseline contracts
    assertTrue(content.contains("turnDegrees:380"))
    assertTrue(content.contains("leverClankMs:1700"))
    assertTrue(content.contains("leverZapMs:2750"))
    assertTrue(content.contains("leverRevealMs:3870"))
    assertTrue(content.contains("id=\"key-button\""))
    assertTrue(content.contains("id=\"reset-view\""))
    assertTrue(content.contains("id=\"face-link\""))
    assertTrue(content.contains("id=\"turn-box\""))
    assertTrue(content.contains("id=\"challenge\""))
    assertTrue(content.contains("id=\"useful\""))
    assertTrue(content.contains("id=\"portraits\""))
    assertTrue(content.contains("id=\"leave-room\""))

    // Living archive writing enhancements
    assertTrue(content.contains("archiveMotes"))
    assertTrue(content.contains("writing-active"))
    assertTrue(content.contains("keyboard-open"))
    assertTrue(content.contains("showGalleryZ"))
    assertTrue(content.contains("ensureFieldVisible"))

    // No em dashes in learner-facing copy
    assertFalse("Standalone HTML should not contain em dashes", content.contains("\u2014"))
  }

  @Test
  fun `haptics bridge validates and parses key vibration patterns`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val bridge = StoryBoxHapticsBridge(context)

    assertArrayEquals(longArrayOf(12L, 3088L, 26L), bridge.parseTimings("[12, 3088, 26]"))
    assertArrayEquals(longArrayOf(24L), bridge.parseTimings("[24]"))
    assertNull(bridge.parseTimings("[]"))
    assertNull(bridge.parseTimings("[-5]"))
    assertNull(bridge.parseTimings("[99999]"))
    assertNull(bridge.parseTimings("not-json"))
  }
}
