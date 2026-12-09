package gg.foreversixty.app.designsystem

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlin.math.max
import kotlin.math.roundToInt

/** A tag (`ui/Tag`): 22 dp, the 12 sp label in sentence case (N1), tinted ground and border; [checked] leads with a tick. */
@Composable
fun Tag(text: String, color: Color, modifier: Modifier = Modifier, checked: Boolean = false) {
    val shape = RoundedCornerShape(TAG_RADIUS)
    Row(
        modifier
            .heightIn(min = 22.dp)
            .border(1.dp, color.copy(alpha = TAG_EDGE_ALPHA), shape)
            .padding(horizontal = FsSpace.space2, vertical = 3.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (checked) Icon(Icons.Filled.Check, contentDescription = null, tint = color, modifier = Modifier.size(11.dp))
        Text(text, style = TAG, color = color)
    }
}

/** A chip's ground: [fill] and a 1 dp [line] border on the control radius (web chips.css), never a full pill. */
fun Modifier.pillSurface(fill: Color, line: Color, shape: Shape = RoundedCornerShape(FsRadius.control)): Modifier =
    background(fill, shape).border(1.dp, line, shape)

/**
 * The art the design system draws (apps/shared/brand/art and the brand seals, copied to
 * res/drawable-nodpi by the forever.shared-fonts plugin): the raid card's cave, the LX seal for the
 * paperdoll medallion, and the site's oxblood seal for the top bar's brand. Background only, never
 * captioned. iOS: `BrandArt`.
 */
enum class BrandArt(@DrawableRes val res: Int) {
    Cave(R.drawable.art_cave),

    /** The LX seal v4 (web/public/seal-400.png): the medallion without a portrait. */
    Seal(R.drawable.art_seal),

    /** The site's oxblood seal (web/public/art/book/seal-256.webp): the brand beside "Forever Sixty". */
    BrandSeal(R.drawable.art_brand_seal),
}

/**
 * The canvas (dark ledger layer 0): near flat, with the faint warm lamp from the top (the mocks'
 * `.phone` ground), edge to edge. iOS: `screenGround()`.
 */
fun Modifier.screenGround(): Modifier = drawBehind {
    drawRect(FsColor.ledgerSurfaceCanvas)
    drawLamp()
}

/** The warm light from the top of a page: `radial-gradient(120% 40% at 60% 0%, rgb(60 40 22 / .28), transparent 60%)`. */
private fun DrawScope.drawLamp() {
    if (size.width <= 0f) return
    drawRect(
        Brush.radialGradient(
            0f to LAMP, LAMP_STOP to Color.Transparent,
            center = Offset(size.width * LAMP_X, 0f),
            radius = size.width * LAMP_WIDTH,
        ),
    )
}

/** A tab root's head: the same leather bar on every tab (round 5's camp road and blue band are retired). */
enum class BandKind { Band, Hero }

/**
 * The top bar's leather (the web's phone bar): the grain over the chrome colour, lit from the top,
 * its foot torn when [bottomLine] (`--tear-bar`), plain at a strip's foot otherwise (the status
 * bar's strip while a page scrolls). iOS: `surfaceBand` / `LedgerBar`.
 */
@Suppress("UNUSED_PARAMETER")
fun Modifier.surfaceBand(bottomLine: Boolean = true, kind: BandKind = BandKind.Band): Modifier =
    if (bottomLine) tornLeather(TornEdge.Bottom) else leather()

/** A page head's light: the lamp over the canvas under the bar, as on the web. iOS: `FadingBand`. */
@Suppress("UNUSED_PARAMETER")
fun Modifier.fadingBand(kind: BandKind = BandKind.Band): Modifier = drawBehind { drawLamp() }

/** [image] scaled to cover [area] at [topLeft], centred across, a little above centre down (the mocks' `center 40%`). */
private fun DrawScope.drawCover(image: ImageBitmap, area: Size, topLeft: Offset) {
    val scale = max(area.width / image.width, area.height / image.height)
    val drawn = IntSize((image.width * scale).roundToInt(), (image.height * scale).roundToInt())
    val offset = IntOffset(
        (topLeft.x + (area.width - drawn.width) / 2).roundToInt(),
        (topLeft.y + (area.height - drawn.height) * CAVE_FOCUS).roundToInt(),
    )
    clipRect(topLeft.x, topLeft.y, topLeft.x + area.width, topLeft.y + area.height) { drawImage(image, dstOffset = offset, dstSize = drawn) }
}

/**
 * A plate's level (ledger.css `.plate`): [None] the plain tray, [Plain] framed (the gilt rule 6 dp
 * inside), [Ornate] the lead plate (the pewter rim, the lit face, the gilt rule, and the gilt corners
 * drawn with [GiltCorners]). One ornate plate a screen. The names keep round 5's frames.
 */
enum class PanelFrame { None, Plain, Ornate }

/**
 * The ledger plate: the panel face with the leather grain and a soft light from the top, the dark
 * rim, the inner highlight and the drop under it; framed or ornate by [frame]; on the raid plaque's
 * cave under the web's hero veil when [cave]. iOS: `.panel(frame:art:)`.
 */
fun Modifier.panel(frame: PanelFrame = PanelFrame.None, cave: Boolean = false): Modifier = composed {
    val art = if (cave) ImageBitmap.imageResource(BrandArt.Cave.res) else null
    val grain = rememberLeatherBrush()
    val ornate = frame == PanelFrame.Ornate
    val radius = if (ornate) FsRadius.ornate else FsRadius.plate
    this
        .drawBehind { drawPlateDrop(radius, ornate) }
        .clip(RoundedCornerShape(radius))
        .drawBehind { drawPlateFace(grain, art, ornate) }
        .drawWithContent {
            drawContent()
            drawPlateEdges(radius, frame)
        }
}

private fun DrawScope.drawPlateDrop(radius: Dp, ornate: Boolean) {
    val drop = if (ornate) FsElevation.plateOrnate else FsElevation.plate
    val r = radius.toPx()
    for (step in 1..DROP_STEPS) {
        val grow = drop.blur.toPx() * step / DROP_STEPS / DROP_SPREAD
        drawRoundRect(
            drop.color.copy(alpha = drop.color.alpha / DROP_STEPS),
            topLeft = Offset(-grow, drop.y.toPx() * step / DROP_STEPS - grow / 2),
            size = Size(size.width + grow * 2, size.height + grow),
            cornerRadius = CornerRadius(r + grow),
        )
    }
    val ring = 1.dp.toPx()
    drawRoundRect(PLATE_OUTER, Offset(-ring, -ring), Size(size.width + ring * 2, size.height + ring * 2), CornerRadius(r + ring))
}

private fun DrawScope.drawPlateFace(grain: Brush, art: ImageBitmap?, ornate: Boolean) {
    if (ornate) drawRect(verticalBrush(listOf(0f to FsColor.ledgerSurfaceHero, 1f to ORNATE_FOOT), 0f, size.height))
    else drawRect(FsColor.ledgerSurfacePanel)
    drawRect(grain, alpha = GRAIN_ALPHA)
    if (art != null) {
        val inset = ORNATE_RULE_INSET.toPx()
        val area = Size(size.width - inset * 2, size.height - inset * 2)
        drawCover(art, area, Offset(inset, inset))
        drawRect(
            Brush.horizontalGradient(0f to VEIL_0, VEIL_MID to VEIL_52, 1f to VEIL_100, startX = inset, endX = size.width - inset),
            topLeft = Offset(inset, inset),
            size = area,
        )
    }
    if (size.width > 0f) {
        drawRect(
            Brush.radialGradient(
                0f to GLOW.copy(alpha = if (ornate) GLOW_ORNATE else GLOW_PLAIN), 1f to Color.Transparent,
                center = Offset(size.width / 2, 0f),
                radius = size.width * GLOW_REACH,
            ),
        )
    }
}

private fun DrawScope.drawPlateEdges(radius: Dp, frame: PanelFrame) {
    val hair = 1.dp.toPx()
    val r = radius.toPx()
    if (frame == PanelFrame.Ornate) {
        val rim = ORNATE_RIM.toPx()
        drawRoundRect(
            verticalBrush(FsGradient.ornateRim, 0f, size.height),
            topLeft = Offset(rim / 2, rim / 2),
            size = Size(size.width - rim, size.height - rim),
            cornerRadius = CornerRadius(r - rim / 2),
            style = Stroke(rim),
        )
        drawInsetRule(ORNATE_RULE_INSET.toPx(), ORNATE_RULE, hair)
        drawInsetRule((ORNATE_RULE_INSET + RULE_GAP).toPx(), ORNATE_RULE_SOFT, hair)
        return
    }
    drawRoundRect(PLATE_BORDER, Offset(hair / 2, hair / 2), Size(size.width - hair, size.height - hair), CornerRadius(r), style = Stroke(hair))
    drawLine(PLATE_HIGHLIGHT, Offset(r, hair * 1.5f), Offset(size.width - r, hair * 1.5f), hair)
    if (frame == PanelFrame.Plain) {
        drawInsetRule(FRAME_INSET.toPx(), FsColor.ledgerRuleGilt, hair)
        drawInsetRule((FRAME_INSET + RULE_GAP).toPx(), FsColor.ledgerRuleGiltSoft, hair)
    }
}

private fun DrawScope.drawInsetRule(inset: Float, color: Color, width: Float) {
    drawRoundRect(
        color,
        topLeft = Offset(inset, inset),
        size = Size(size.width - inset * 2, size.height - inset * 2),
        cornerRadius = CornerRadius(RULE_RADIUS.toPx()),
        style = Stroke(width),
    )
}

/** The lead card: the framed plate. */
fun Modifier.primaryCard(): Modifier = panel(PanelFrame.Plain)

/** A list card: the plain plate. */
fun Modifier.quietCard(): Modifier = panel()

/**
 * The ornate plate (board `.plate.is-ornate`): the framed face over the cave, the gilt corners last.
 * The content keeps [ORNATE_SIDE] at the sides and a corner's height at the top and foot, so no
 * line ever sits under a corner. iOS: `OrnatePlate`.
 */
@Composable
fun OrnatePlate(modifier: Modifier = Modifier, cave: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    Box(modifier.fillMaxWidth().panel(PanelFrame.Ornate, cave)) {
        Column(Modifier.fillMaxWidth().padding(horizontal = ORNATE_SIDE, vertical = ORNATE_END), content = content)
        GiltCorners(Modifier.matchParentSize())
    }
}

/** A tag's words: the label role at 600 (spec 3.4, Tag). */
private val TAG = FsType.label.copy(fontWeight = FontWeight.SemiBold)
private val TAG_RADIUS = 11.dp
private const val TAG_EDGE_ALPHA = 0.45f

private val FRAME_INSET = 6.dp
private val ORNATE_SIDE = 24.dp
/** A gilt corner reaches this far in; the content starts below it and ends above it. */
private val ORNATE_END = FsSize.giltCorner - 4.dp
private val ORNATE_RIM = 3.dp
private val ORNATE_RULE_INSET = 7.dp
private val RULE_GAP = 4.dp
private val RULE_RADIUS = 3.dp
private val ORNATE_RULE = Color(0x73D8B25A)
private val ORNATE_RULE_SOFT = Color(0x38D8B25A)
private const val GRAIN_ALPHA = 0.55f
private const val DROP_STEPS = 3
private const val DROP_SPREAD = 3f
private val PLATE_OUTER = Color(0xFF0F0A06)
private val PLATE_BORDER = Color(0xFF3E2D1F)
private val PLATE_HIGHLIGHT = Color(0x14FFDEAA)
private val ORNATE_FOOT = Color(0xFF30221A)
private val GLOW = Color(0xFFFFC478)
private const val GLOW_PLAIN = 0.06f
private const val GLOW_ORNATE = 0.12f
private const val GLOW_REACH = 0.6f
private val VEIL_0 = Color(0xF0120C08)
private val VEIL_52 = Color(0xDB120C08)
private val VEIL_100 = Color(0x9E120C08)
private const val VEIL_MID = 0.52f
private const val CAVE_FOCUS = 0.4f
private val LAMP = Color(0x473C2816)
private const val LAMP_STOP = 0.6f
private const val LAMP_X = 0.6f
private const val LAMP_WIDTH = 1.2f
