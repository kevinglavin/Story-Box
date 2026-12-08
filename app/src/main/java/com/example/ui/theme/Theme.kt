package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val StoryBoxColorScheme =
  darkColorScheme(
    primary = FyitGold,
    onPrimary = FyitCharcoal,
    primaryContainer = FyitDeepBlue,
    onPrimaryContainer = FyitIvory,
    secondary = FyitSkyBlue,
    onSecondary = FyitCharcoal,
    secondaryContainer = FyitTeal,
    onSecondaryContainer = FyitIvory,
    tertiary = FyitOrange,
    onTertiary = FyitCharcoal,
    error = FyitRed,
    onError = FyitIvory,
    background = FyitArchiveDark,
    onBackground = FyitIvory,
    surface = FyitArchiveDark,
    onSurface = FyitIvory,
    surfaceVariant = FyitArchiveSurface,
    onSurfaceVariant = FyitSkyBlue,
  )

@Composable
fun StoryBoxTheme(content: @Composable () -> Unit) {
  MaterialTheme(
    colorScheme = StoryBoxColorScheme,
    typography = Typography,
    content = content,
  )
}
