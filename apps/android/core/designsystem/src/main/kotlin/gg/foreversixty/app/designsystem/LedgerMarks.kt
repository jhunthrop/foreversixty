package gg.foreversixty.app.designsystem

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The ledger's small marks (ledger.css: `.meter`, `.crest`, `.item`, `.trow.is-own`, `.seal`,
 * `.boss` with `.metal-*`), drawn from the tokens so every screen shares one of each. iOS:
 * `LedgerMarks.swift`.
 */

/** A meter (ledger.css `.meter`): the sunk dark well and its gilt fill at [fraction] (0 to 1). */
@Composable
fun Meter(fraction: Float, modifier: Modifier = Modifier, fill: List<Pair<Float, Color>> = FsGradient.meterGilt) {
    require(fraction.isFinite()) { "Meter fraction must be finite, was $fraction" }
    val shown = fraction.coerceIn(0f, 1f)
    Box(modifier.height(METER_HEIGHT).drawBehind { drawMeter(shown, fill) })
}

private fun DrawScope.drawMeter(fraction: Float, fill: List<Pair<Float, Color>>) {
    val radius = CornerRadius(METER_RADIUS.toPx())
    drawRoundRect(METER_WELL, cornerRadius = radius)
    drawRoundRect(METER_EDGE, cornerRadius = radius, style = Stroke(1.dp.toPx()))
    drawRect(Color.Black.copy(alpha = WELL_SHADE), topLeft = Offset(1.dp.toPx(), 1.dp.toPx()), size = Size(size.width - 2.dp.toPx(), 2.dp.toPx()))
    if (fraction <= 0f) return
    val inset = 1.dp.toPx()
    val bar = Size((size.width - 2 * inset) * fraction, size.height - 2 * inset)
    val barRadius = CornerRadius(2.dp.toPx())
    drawRoundRect(verticalBrush(fill, inset, bar.height), Offset(inset, inset), bar, barRadius)
    drawRect(Color.White.copy(alpha = FILL_LIGHT), Offset(inset, inset), Size(bar.width, 1.dp.toPx()))
    drawRect(Color.Black.copy(alpha = FILL_SHADE), Offset(inset, inset + bar.height - 2.dp.toPx()), Size(bar.width, 2.dp.toPx()))
}

/** A crest (ledger.css `.crest`): the round image in a [ring] of its colour, a dark keyline and its drop. */
@Composable
fun Crest(painter: Painter, ring: Color, size: Dp, modifier: Modifier = Modifier) {
    Box(
        modifier.size(size).drawBehind {
            val r = this.size.minDimension / 2
            drawCircle(Color.Black.copy(alpha = DROP_ALPHA), r + CREST_KEY.toPx(), center + Offset(0f, 2.dp.toPx()))
            drawCircle(CREST_KEYLINE, r + CREST_KEY.toPx())
            drawCircle(ring, r + CREST_RING.toPx())
        },
    ) {
        Image(painter, contentDescription = null, modifier = Modifier.size(size).clip(CircleShape))
    }
}

/**
 * An item or place socket (ledger.css `.item`): an item wears its [quality] ring; a boss or zone
 * icon ([quality] null) sits in the neutral inset frame, never a quality ring.
 */
fun Modifier.itemSocket(quality: Color?): Modifier = drawWithContent {
    drawContent()
    val radius = CornerRadius(SOCKET_RADIUS.toPx())
    if (quality != null) {
        drawRoundRect(quality, cornerRadius = radius, style = Stroke(SOCKET_RING.toPx()))
    } else {
        drawRoundRect(FsColor.ledgerLineInset, cornerRadius = radius, style = Stroke(1.dp.toPx()))
        drawRoundRect(Color.Black.copy(alpha = BOSS_KEY_ALPHA), Offset(-1.dp.toPx(), -1.dp.toPx()), Size(size.width + 2.dp.toPx(), size.height + 2.dp.toPx()), CornerRadius(radius.x + 1.dp.toPx()), style = Stroke(1.dp.toPx()))
    }
}

/** Your own row in a ranking or roster (ledger.css `.trow.is-own`): the oxblood tint and its 4 dp mark. */
fun Modifier.ownRow(): Modifier = drawBehind {
    drawRect(Brush.horizontalGradient(*OWN_ROW.toTypedArray()))
    drawRect(OWN_MARK, size = Size(OWN_MARK_WIDTH.toPx(), size.height))
}

/** A guild's boost level as its red wax seal (design/assets/brand/boost-v2). Level 0, or no guild, shows level I. */
@Composable
fun WaxSeal(level: Int, size: Dp, modifier: Modifier = Modifier) {
    require(level >= 0) { "Boost level must not be negative, was $level" }
    val art = when (level.coerceAtMost(MAX_SEAL)) {
        0, 1 -> R.drawable.seal_boost_1
        2 -> R.drawable.seal_boost_2
        else -> R.drawable.seal_boost_3
    }
    Image(
        painterResource(art),
        contentDescription = null,
        modifier = modifier.size(size).drawBehind {
            drawCircle(Color.Black.copy(alpha = DROP_ALPHA), this.size.minDimension * SEAL_SHADOW_REACH, center + Offset(0f, 1.dp.toPx()))
        },
    )
}

/** A tier's letter (ledger.css `.boss.metal-*`). */
enum class Tier(val letter: String, val face: List<Pair<Float, Color>>, val well: Color) {
    S("S", FsGradient.bossS, FsColor.ledgerWellS),
    A("A", FsGradient.bossA, FsColor.ledgerWellA),
    B("B", FsGradient.bossB, FsColor.ledgerWellB),
    C("C", FsGradient.bossC, FsColor.ledgerWellC),
    D("D", FsGradient.bossD, FsColor.ledgerWellD),
}

/** The tier plate's emblem (ledger.css `.boss`): the raised metal boss (a star for S), its sunk well and the letter. */
@Composable
fun TierPlate(tier: Tier, modifier: Modifier = Modifier, size: Dp = TIER_SIZE) {
    Box(modifier.size(size).drawBehind { drawBoss(tier) }, contentAlignment = Alignment.Center) {
        Text(tier.letter, style = TextStyle(fontFamily = FsFont.title, fontSize = (size.value * TIER_LETTER).sp, color = TIER_INK))
    }
}

private fun DrawScope.drawBoss(tier: Tier) {
    val outline = polygon(if (tier == Tier.S) STAR else OCTAGON)
    drawPath(Path().apply { addPath(outline, Offset(0f, 2.dp.toPx())) }, Color.Black.copy(alpha = DROP_ALPHA))
    drawPath(outline, Brush.linearGradient(*tier.face.toTypedArray(), start = Offset.Zero, end = Offset(size.width, size.height)))
    val inset = size.width * WELL_INSET
    val well = Size(size.width - 2 * inset, size.height - 2 * inset)
    val wellRadius = CornerRadius(3.dp.toPx())
    drawRoundRect(WELL_RIM, Offset(inset - 2.5.dp.toPx(), inset - 2.5.dp.toPx()), Size(well.width + 5.dp.toPx(), well.height + 5.dp.toPx()), wellRadius)
    drawRoundRect(Color.Black.copy(alpha = WELL_KEY), Offset(inset - 1.5.dp.toPx(), inset - 1.5.dp.toPx()), Size(well.width + 3.dp.toPx(), well.height + 3.dp.toPx()), wellRadius)
    drawRoundRect(Brush.verticalGradient(listOf(tier.well, lerpBlack(tier.well)), inset, inset + well.height), Offset(inset, inset), well, wellRadius)
}

private fun DrawScope.polygon(points: List<Pair<Float, Float>>): Path = Path().apply {
    points.forEachIndexed { i, (x, y) -> if (i == 0) moveTo(x * size.width, y * size.height) else lineTo(x * size.width, y * size.height) }
    close()
}

private fun lerpBlack(color: Color): Color = Color(color.red * WELL_DARK, color.green * WELL_DARK, color.blue * WELL_DARK, color.alpha)

private val OCTAGON = listOf(.18f to .04f, .82f to .04f, .96f to .18f, .96f to .82f, .82f to .96f, .18f to .96f, .04f to .82f, .04f to .18f)
private val STAR = listOf(
    .5f to 0f, .59f to .13f, .87f to .13f, .87f to .41f, 1f to .5f, .87f to .59f, .87f to .87f, .59f to .87f,
    .5f to 1f, .41f to .87f, .13f to .87f, .13f to .59f, 0f to .5f, .13f to .41f, .13f to .13f, .41f to .13f,
)

private val METER_HEIGHT = 12.dp
private val METER_RADIUS = 4.dp
private val METER_WELL = FsColor.ledgerMeterWell
private val METER_EDGE = FsColor.ledgerTrackEdge
private const val WELL_SHADE = 0.6f
private const val FILL_LIGHT = 0.3f
private const val FILL_SHADE = 0.25f
private const val DROP_ALPHA = 0.55f
private val CREST_RING = 2.dp
private val CREST_KEY = 3.5.dp
private val CREST_KEYLINE = FsColor.ledgerCrestKeyline
private val SOCKET_RADIUS = 4.dp
private val SOCKET_RING = 1.5.dp
private const val BOSS_KEY_ALPHA = 0.6f
private val OWN_ROW = FsGradient.ownRow
private val OWN_MARK = FsColor.ledgerOwnMark
private val OWN_MARK_WIDTH = 4.dp
private const val MAX_SEAL = 3
private const val SEAL_SHADOW_REACH = 0.42f
private val TIER_SIZE = 46.dp
private const val TIER_LETTER = 0.52f
private val TIER_INK = FsColor.ledgerTierInk
private const val WELL_INSET = 0.23f
private val WELL_RIM = FsColor.ledgerTierWellRim
private const val WELL_KEY = 0.5f
private const val WELL_DARK = 0.7f
