package gg.foreversixty.app.designsystem

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit

/**
 * Material 3 mapped onto the generated tokens (Tokens.kt: FsColor, FsType, FsTextSize, FsRadius,
 * FsSpace, from design/tokens/tokens.json) in the dark ledger (design/mocks/_ledger/ledger.css):
 * the canvas ground, panel faces, chrome leather behind the bars, oxblood for the one primary
 * action, bronze for secondary, gilt for selection and accents. Native controls take only the tint;
 * the ledger materials (leather, plates, enamel buttons) come from Ledger.kt, Surfaces.kt and
 * BrandButton.kt. The site is dark only, so the app is too. The faces are FsFont's (Open Sans for
 * body, labels and figures; Marcellus for titles), from apps/shared/fonts through the
 * forever.shared-fonts plugin (res/font).
 */
private val ForeverColors = darkColorScheme(
    primary = FsColor.ledgerOxblood,
    onPrimary = FsColor.ledgerRibbonInk,
    primaryContainer = FsColor.ledgerOxbloodLo,
    onPrimaryContainer = FsColor.ledgerRibbonInk,
    secondary = FsColor.ledgerBronzeHi,
    onSecondary = FsColor.ledgerInk1,
    secondaryContainer = FsColor.ledgerSurfaceRaised,
    onSecondaryContainer = FsColor.ledgerMetalGilt,
    tertiary = FsColor.ledgerMetalGilt,
    background = FsColor.ledgerSurfaceCanvas,
    onBackground = FsColor.ledgerInk1,
    surface = FsColor.ledgerSurfacePanel,
    onSurface = FsColor.ledgerInk1,
    surfaceVariant = FsColor.ledgerSurfaceRaised,
    onSurfaceVariant = FsColor.ledgerInk2,
    surfaceContainer = FsColor.ledgerSurfaceChrome,
    surfaceContainerHigh = FsColor.ledgerSurfaceRaised,
    outline = FsColor.ledgerLineInset,
    outlineVariant = FsColor.ledgerRuleGiltSoft,
    error = FsColor.ledgerDangerInk,
)

private fun styled(family: FontFamily, weight: FontWeight, size: TextUnit) =
    TextStyle(fontFamily = family, fontWeight = weight, fontSize = size)

private fun heading(size: TextUnit) = styled(FsFont.title, FontWeight.Normal, size)

private fun body(size: TextUnit) = styled(FsFont.body, FontWeight.Normal, size)

private val ForeverTypography = Typography(
    headlineMedium = heading(FsTextSize.h1Phone),
    headlineSmall = heading(FsTextSize.h2),
    // The M3 top app bar's title (the mock's Android bar: Marcellus 22).
    titleLarge = FsType.barTitle,
    titleMedium = heading(FsTextSize.cardTitle),
    bodyLarge = body(FsType.body.fontSize).copy(lineHeight = FsType.body.lineHeight),
    bodyMedium = body(FsType.body.fontSize).copy(lineHeight = FsType.body.lineHeight),
    labelLarge = body(FsTextSize.meta).copy(fontWeight = FontWeight.SemiBold),
    labelMedium = body(FsTextSize.meta).copy(fontWeight = FontWeight.SemiBold),
    labelSmall = body(FsTextSize.micro).copy(fontWeight = FontWeight.SemiBold),
)

@Composable
fun ForeverTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = ForeverColors, typography = ForeverTypography, content = content)
}
