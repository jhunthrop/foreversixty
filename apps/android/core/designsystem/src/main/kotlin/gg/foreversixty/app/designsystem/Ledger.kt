package gg.foreversixty.app.designsystem

import android.graphics.BitmapShader
import android.graphics.Matrix
import android.graphics.Shader
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.toRect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The dark ledger's materials (design/mocks/apps/dark-ledger/native-assets.md, the web's ledger.css):
 * the leather of the bars and the drawer, its one torn edge, the gilt corners of an ornate plate.
 * Every value comes from the tokens (FsColor.ledger*, FsGradient, FsSize) or the kit's generated
 * tear (TearEdges.kt). iOS: `Ledger.swift`.
 */

/** A token gradient as a vertical brush over [height] px from [top]. */
fun verticalBrush(stops: List<Pair<Float, Color>>, top: Float = 0f, height: Float = Float.POSITIVE_INFINITY): Brush =
    Brush.verticalGradient(*stops.toTypedArray(), startY = top, endY = if (height.isInfinite()) Float.POSITIVE_INFINITY else top + height)

/** A token gradient as a horizontal brush across [width] px from [left]. */
fun horizontalBrush(stops: List<Pair<Float, Color>>, left: Float, width: Float): Brush =
    Brush.horizontalGradient(*stops.toTypedArray(), startX = left, endX = left + width)

/**
 * The leather grain (apps/shared/brand/ledger/leather-tile.png, the web's leather.webp): the 768 px
 * tile repeated at [FsSize.leatherTile] (a 2x tile), as a brush. Remembered per density.
 */
@Composable
fun rememberLeatherBrush(): ShaderBrush {
    val tile = ImageBitmap.imageResource(R.drawable.ledger_leather)
    val side = with(LocalDensity.current) { FsSize.leatherTile.toPx() }
    return remember(tile, side) {
        val shader = BitmapShader(tile.asAndroidBitmap(), Shader.TileMode.REPEAT, Shader.TileMode.REPEAT)
        shader.setLocalMatrix(Matrix().apply { setScale(side / tile.width, side / tile.height) })
        ShaderBrush(shader)
    }
}

/** The leather behind this element, edge to edge, with the bar's light from the top ([FsGradient.bar]). */
fun Modifier.leather(lit: Boolean = true): Modifier = composed {
    val grain = rememberLeatherBrush()
    drawBehind { drawLeather(grain, lit) }
}

private fun DrawScope.drawLeather(grain: Brush, lit: Boolean) {
    drawRect(FsColor.ledgerSurfaceChrome)
    drawRect(grain)
    if (lit) drawRect(verticalBrush(FsGradient.bar.map { (p, c) -> p to c.copy(alpha = BAR_LIGHT_ALPHA) }, 0f, LIT_DEPTH.toPx()))
}

/** Which edge of a leather strip is torn: the top bar's foot, or the tab bar's head (the same path flipped). */
enum class TornEdge { Bottom, Top }

/**
 * A leather strip with its torn [edge] (the web's `.bar` over `.bar-rim`): the lighter rim, the
 * leather inside it and the contact shadow under the tear.
 */
fun Modifier.tornLeather(edge: TornEdge): Modifier = composed {
    val grain = rememberLeatherBrush()
    val density = LocalDensity.current.density
    drawBehind {
        val leather = tornOutline(edge, size.width, size.height, density, 0f)
        val rim = tornOutline(edge, size.width, size.height, density, RIM_INSET)
        val shadowOffset = if (edge == TornEdge.Bottom) 2.dp.toPx() else -2.dp.toPx()
        drawContextShadow(rim, shadowOffset)
        drawPath(rim, verticalBrush(listOf(0f to RIM_TOP, 1f to RIM_FOOT)))
        clipPathDraw(leather) { drawLeather(grain, lit = edge == TornEdge.Bottom) }
    }
}

private fun DrawScope.drawContextShadow(path: Path, dy: Float) {
    val shadow = Path().apply { addPath(path, Offset(0f, dy)) }
    drawPath(shadow, Color.Black.copy(alpha = TEAR_SHADOW_ALPHA))
}

private inline fun DrawScope.clipPathDraw(path: Path, block: DrawScope.() -> Unit) {
    drawContext.canvas.save()
    drawContext.canvas.clipPath(path)
    block()
    drawContext.canvas.restore()
}

/** The torn outline in px: the kit's depths (dp) times [density], [inset] dp shallower for the rim. */
internal fun tornOutline(edge: TornEdge, width: Float, height: Float, density: Float, inset: Float): Path = Path().apply {
    val last = TEAR_BAR_DEPTHS.lastIndex
    fun y(i: Int): Float {
        val depth = (TEAR_BAR_DEPTHS[i] - inset).coerceAtLeast(0f) * density
        return if (edge == TornEdge.Bottom) height - depth else depth
    }
    if (edge == TornEdge.Bottom) moveTo(0f, 0f) else moveTo(0f, height)
    lineTo(width, if (edge == TornEdge.Bottom) 0f else height)
    for (i in last downTo 0) lineTo(width * i / last, y(i))
    close()
}

/** The drawer's torn right edge (`--tear-nav`) in px, [inset] dp shallower for its rim. */
internal fun tornSideOutline(width: Float, height: Float, density: Float, inset: Float): Path = Path().apply {
    val last = TEAR_NAV_DEPTHS.lastIndex
    moveTo(0f, 0f)
    for (i in 0..last) lineTo(width - (TEAR_NAV_DEPTHS[i] - inset).coerceAtLeast(0f) * density, height * i / last)
    lineTo(0f, height)
    close()
}

/** The drawer's sheet: leather with its torn right edge over the lighter rim. */
fun Modifier.tornSideLeather(): Modifier = composed {
    val grain = rememberLeatherBrush()
    val density = LocalDensity.current.density
    drawBehind {
        val leather = tornSideOutline(size.width, size.height, density, 0f)
        val rim = tornSideOutline(size.width, size.height, density, RIM_INSET)
        drawPath(rim, Brush.horizontalGradient(listOf(RIM_TOP, RIM_FOOT)))
        clipPathDraw(leather) { drawLeather(grain, lit = false) }
    }
}

/**
 * The ornate plate's four gilt corners (apps/shared/brand/ledger/ledger-corner.svg as
 * `ic_gilt_corner`), mirrored per corner, [FsSize.giltCorner] each. Place last in the plate's Box
 * with `Modifier.matchParentSize()`. Decorative only.
 */
@Composable
fun GiltCorners(modifier: Modifier = Modifier, size: Dp = FsSize.giltCorner) {
    Box(modifier.padding(GILT_INSET)) {
        val corner = painterResource(R.drawable.ic_gilt_corner)
        listOf(
            Alignment.TopStart to (1f to 1f),
            Alignment.TopEnd to (-1f to 1f),
            Alignment.BottomEnd to (-1f to -1f),
            Alignment.BottomStart to (1f to -1f),
        ).forEach { (alignment, flip) ->
            Image(
                corner,
                contentDescription = null,
                modifier = Modifier
                    .align(alignment)
                    .size(size)
                    .graphicsLayer(scaleX = flip.first, scaleY = flip.second),
            )
        }
    }
}

/** A gilt hairline that fades at both ends (`.hair`). */
fun Modifier.giltHairline(): Modifier = drawBehind {
    drawRect(
        Brush.horizontalGradient(
            0f to Color.Transparent, 0.12f to FsColor.ledgerRuleGilt, 0.88f to FsColor.ledgerRuleGilt, 1f to Color.Transparent,
        ),
    )
}

/** How much shallower the lighter rim's tear is than the leather's (`--tear-bar-rim`). */
/** How deep the torn edge reaches into its strip: content keeps clear of it. */
val TornEdgeDepth = 12.dp

/**
 * The active tab's enamel pill (phone.css `.android .tab-i.on .pill`): the oxblood ribbon face, a
 * light lip on top, a dark lip below and the hard outline. Only the active nav item wears it.
 */
fun Modifier.enamelPill(): Modifier = drawBehind {
    val radius = CornerRadius(size.height / 2)
    val lip = PILL_LIP.toPx()
    drawRoundRect(Color.Black.copy(alpha = PILL_DROP_ALPHA), topLeft = Offset(0f, 2.dp.toPx()), size = size, cornerRadius = radius)
    drawRoundRect(FsColor.ledgerOxbloodEdge, topLeft = Offset(-1f, -1f), size = Size(size.width + 2f, size.height + 2f), cornerRadius = radius)
    drawRoundRect(verticalBrush(FsGradient.ribbonPill, 0f, size.height), size = size, cornerRadius = radius)
    clipPathDraw(Path().apply { addRoundRect(RoundRect(size.toRect(), radius)) }) {
        drawRect(PILL_LIP_TOP, size = Size(size.width, lip))
        drawRect(PILL_LIP_FOOT, topLeft = Offset(0f, size.height - lip), size = Size(size.width, lip))
    }
}

/** A count on a tab or row (phone.css `.cnt`): oxblood-hi with a dark ring. */
@Composable
fun LedgerBadge(count: Int, modifier: Modifier = Modifier) {
    Box(
        modifier
            .heightIn(min = BADGE_SIZE)
            .widthIn(min = BADGE_SIZE)
            .border(1.5.dp, BADGE_RING, RoundedCornerShape(BADGE_SIZE / 2))
            .padding(1.5.dp)
            .background(FsColor.ledgerOxbloodHi, RoundedCornerShape(BADGE_SIZE / 2))
            .padding(horizontal = 5.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(count.toString(), style = FsType.tab.copy(fontSize = 11.sp, lineHeight = 15.sp), color = BADGE_INK, maxLines = 1)
    }
}

private val PILL_LIP = 1.5.dp
private const val PILL_DROP_ALPHA = 0.55f
private val PILL_LIP_TOP = FsColor.ledgerRibbonEdgeLit
private val PILL_LIP_FOOT = FsColor.ledgerRibbonEdgeFoot
private val BADGE_SIZE = 18.dp
private val BADGE_RING = FsColor.ledgerBadgeRing
private val BADGE_INK = FsColor.ledgerBadgeInk
private const val RIM_INSET = 1.7f
private val RIM_TOP = FsColor.ledgerRimBarHi
private val RIM_FOOT = FsColor.ledgerRimBarLo
private const val TEAR_SHADOW_ALPHA = 0.55f
private const val BAR_LIGHT_ALPHA = 0.55f
private val LIT_DEPTH = 68.dp
private val GILT_INSET = 4.dp
