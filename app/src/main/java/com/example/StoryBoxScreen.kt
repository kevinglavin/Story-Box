package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color as AndroidColor
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner

private const val STORY_BOX_ASSET_PATH = "storybox/story-box.html"
private const val STORY_BOX_BASE_URL = "https://storybox.fyit.local/"

@Composable
fun StoryBoxScreen(
  onExitApp: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val context = LocalContext.current
  val lifecycleOwner = LocalLifecycleOwner.current
  var reloadTrigger by remember { mutableIntStateOf(0) }
  var webViewRef by remember { mutableStateOf<WebView?>(null) }

  val standaloneHtml =
    remember(reloadTrigger) { loadBundledStoryBoxHtml(context) }

  val hapticsBridge = remember(context) { StoryBoxHapticsBridge(context.applicationContext) }

  // Route system Back cleanly within Story Box states (Settings -> Inside -> Outside -> Exit).
  BackHandler(enabled = standaloneHtml != null) {
    val activeWebView = webViewRef
    if (activeWebView == null) {
      onExitApp()
      return@BackHandler
    }
    activeWebView.evaluateJavascript(
      """
      (function() {
        var settings = document.querySelector('.settings');
        if (settings && settings.open) {
          settings.open = false;
          return 'handled';
        }
        var stage = document.getElementById('stage');
        var state = stage ? stage.dataset.state : '';
        if (state === 'travel' || state === 'levers') {
          var skip = document.getElementById('skip');
          if (skip && !skip.hidden) { skip.click(); return 'handled'; }
        }
        if (state === 'inside') {
          var leave = document.getElementById('leave-room');
          if (leave && !leave.hidden) { leave.click(); return 'handled'; }
        }
        return 'exit';
      })();
      """.trimIndent()
    ) { result ->
      if (result?.contains("exit") == true) {
        onExitApp()
      }
    }
  }

  DisposableEffect(lifecycleOwner, webViewRef) {
    val observer = LifecycleEventObserver { _, event ->
      when (event) {
        Lifecycle.Event.ON_RESUME -> webViewRef?.onResume()
        Lifecycle.Event.ON_PAUSE -> {
          hapticsBridge.cancel()
          webViewRef?.onPause()
        }
        Lifecycle.Event.ON_DESTROY -> {
          hapticsBridge.cancel()
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
    }
  }

  val webViewDescription = stringResource(R.string.story_box_webview_description)

  Box(
    modifier =
      modifier
        .fillMaxSize()
        .background(MaterialTheme.colorScheme.background)
        .systemBarsPadding()
        .imePadding()
        .testTag("story_box_root"),
  ) {
    if (standaloneHtml != null) {
      AndroidView(
        modifier =
          Modifier.fillMaxSize()
            .semantics { contentDescription = webViewDescription }
            .testTag("story_box_webview"),
        factory = { viewContext ->
          createStoryBoxWebView(viewContext, hapticsBridge, standaloneHtml).also {
            webViewRef = it
          }
        },
        update = { webView ->
          webViewRef = webView
        },
        onRelease = { webView ->
          hapticsBridge.cancel()
          webView.stopLoading()
          webView.destroy()
          if (webViewRef === webView) {
            webViewRef = null
          }
        },
      )
    } else {
      StoryBoxLoadError(
        onRetry = { reloadTrigger++ },
        modifier = Modifier.align(Alignment.Center),
      )
    }
  }
}

@Composable
private fun StoryBoxLoadError(
  onRetry: () -> Unit,
  modifier: Modifier = Modifier,
) {
  Column(
    modifier = modifier.padding(24.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    Text(
      text = stringResource(R.string.story_box_load_error_title),
      style = MaterialTheme.typography.titleMedium,
      color = MaterialTheme.colorScheme.onBackground,
    )
    Button(
      onClick = onRetry,
      modifier = Modifier.minimumInteractiveComponentSize().testTag("retry_button"),
    ) {
      Icon(
        imageVector = Icons.Rounded.Refresh,
        contentDescription = null,
        modifier = Modifier.padding(end = 8.dp),
      )
      Text(text = stringResource(R.string.story_box_load_error_retry))
    }
  }
}

internal fun loadBundledStoryBoxHtml(context: Context): String? {
  return try {
    context.assets.open(STORY_BOX_ASSET_PATH).bufferedReader(Charsets.UTF_8).use { it.readText() }
  } catch (_: Exception) {
    null
  }
}

@SuppressLint("SetJavaScriptEnabled")
private fun createStoryBoxWebView(
  context: Context,
  hapticsBridge: StoryBoxHapticsBridge,
  htmlContent: String,
): WebView {
  return WebView(context).apply {
    layoutParams =
      ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      )
    setBackgroundColor(AndroidColor.parseColor("#0A191D"))
    isFocusable = true
    isFocusableInTouchMode = true
    overScrollMode = WebView.OVER_SCROLL_NEVER

    settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      mediaPlaybackRequiresUserGesture = false
      allowFileAccess = false
      allowContentAccess = false
      useWideViewPort = true
      loadWithOverviewMode = true
      setSupportZoom(false)
      builtInZoomControls = false
      displayZoomControls = false
    }

    webChromeClient = WebChromeClient()
    webViewClient =
      object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
          view: WebView?,
          request: WebResourceRequest?,
        ): Boolean {
          // Keep the offline prototype self-contained inside the local origin.
          val host = request?.url?.host
          return host != "storybox.fyit.local"
        }
      }

    addJavascriptInterface(hapticsBridge, "AndroidHaptics")
    loadDataWithBaseURL(STORY_BOX_BASE_URL, htmlContent, "text/html", "UTF-8", null)
  }
}
