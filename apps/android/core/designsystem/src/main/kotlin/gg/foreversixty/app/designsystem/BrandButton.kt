package gg.foreversixty.app.designsystem

import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The ledger buttons (ledger.css `.btn`): a chamfered pewter frame, a dark seam and a pillowed face.
 * [Primary] the oxblood enamel (one a screen), [Secondary] the gilt bronze, [Accent] the same bronze
 * (round 5's gold outline retired), [Destructive] the blackened iron with an ember label (never the
 * enamel), [Quiet] a gilt text link. Pressed, the bevel inverts and the face sinks; disabled, the
 * metal dulls. iOS: `LedgerButton`.
 */
enum class BrandButtonKind { Primary, Secondary, Accent, Destructive, Quiet }

/** One button for every kind: full width by default; `fill = false` hugs the label. */
@Composable
fun BrandButton(
    label: String,
    kind: BrandButtonKind,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    busy: Boolean = false,
    enabled: Boolean = true,
    height: Dp = 48.dp,
    fill: Boolean = true,
    leadingIcon: ImageVector? = null,
    /** The leading icon at the label's size, so it grows with the font scale (16 at 1x). */
    iconScalesWithText: Boolean = false,
) {
    val iconSize = if (iconScalesWithText) with(LocalDensity.current) { ICON_TEXT_SIZE.toDp() } else ICON_SIZE
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val live = enabled && !busy
    val ink = if (enabled || busy) contentColor(kind) else DISABLED_INK
    val size = if (fill) modifier.fillMaxWidth().heightIn(min = height) else modifier.heightIn(min = height)
    Row(
        size
            .ledgerButton(kind, pressed, enabled || busy)
            .clickable(interaction, indication = null, enabled = live, role = Role.Button, onClick = onClick)
            .padding(if (kind == BrandButtonKind.Quiet) QUIET_PADDING else PADDING)
            .padding(top = if (pressed && kind != BrandButtonKind.Quiet) 2.dp else 0.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (busy) {
            CircularProgressIndicator(Modifier.size(18.dp), color = ink, strokeWidth = 2.dp)
        } else {
            if (leadingIcon != null) {
                Icon(leadingIcon, contentDescription = null, tint = ink, modifier = Modifier.size(iconSize))
                Spacer(Modifier.width(FsSpace.space2))
            }
            Text(label, style = labelStyle(kind), color = ink, textAlign = TextAlign.Center)
        }
    }
}

/** A button's label: the button role with the metal's embossed shadow; Quiet underlines nothing at rest. */
fun labelStyle(kind: BrandButtonKind) = when (kind) {
    BrandButtonKind.Quiet -> ScaledType.button.copy(textDecoration = TextDecoration.None)
    else -> ScaledType.button.copy(shadow = Shadow(INK_SHADOW, Offset(0f, 2f), 1f))
}

/**
 * The ledger button's metal behind this element: the chamfered rim, the seam, the face and its
 * bevel, per [kind]; [pressed] inverts the bevel; not [enabled] dulls it. Quiet draws nothing.
 * FlowButton and the bars' small buttons share it.
 */
fun Modifier.ledgerButton(kind: BrandButtonKind, pressed: Boolean = false, enabled: Boolean = true): Modifier =
    if (kind == BrandButtonKind.Quiet) this else drawBehind { drawLedgerButton(metalOf(kind, enabled), pressed) }

private class Metal(val rim: List<Pair<Float, Color>>, val seam: Color, val face: List<Pair<Float, Color>>, val bevel: Color, val lip: Color)

private fun metalOf(kind: BrandButtonKind, enabled: Boolean): Metal = when {
    !enabled -> DISABLED
    kind == BrandButtonKind.Primary -> ENAMEL
    kind == BrandButtonKind.Destructive -> IRON
    else -> BRONZE
}

private fun DrawScope.drawLedgerButton(metal: Metal, pressed: Boolean) {
    val chamfer = FsSize.chamfer.toPx()
    val rim = RIM.toPx()
    // The contact shadow, then the frame, the seam, the face.
    drawPath(chamfered(chamfer, 0f, Offset(0f, 2.dp.toPx())), Color.Black.copy(alpha = SHADOW_ALPHA))
    val frame = if (pressed) metal.rim.map { (p, c) -> (1f - p) to c }.reversed() else metal.rim
    drawPath(chamfered(chamfer, 0f), verticalBrush(frame, 0f, size.height))
    drawPath(chamfered(chamfer - 1f, rim - 1.dp.toPx()), metal.seam)
    val face = chamfered(chamfer - 2f, rim)
    val faceStops = if (pressed) metal.face.map { (p, c) -> (1f - p) to c }.reversed() else metal.face
    drawPath(face, verticalBrush(faceStops, rim, size.height - rim * 2))
    val line = BEVEL.toPx()
    val top = if (pressed) metal.lip else metal.bevel
    val foot = if (pressed) metal.bevel else metal.lip
    drawLine(top, Offset(rim + chamfer, rim + line / 2), Offset(size.width - rim - chamfer, rim + line / 2), line)
    drawLine(foot, Offset(rim + chamfer, size.height - rim - line / 2), Offset(size.width - rim - chamfer, size.height - rim - line / 2), line)
}

/** The octagon a ledger button is cut to: [cut] at each corner, [inset] in from the edge. */
private fun DrawScope.chamfered(cut: Float, inset: Float, offset: Offset = Offset.Zero): Path = Path().apply {
    val l = inset + offset.x
    val t = inset + offset.y
    val r = size.width - inset + offset.x
    val b = size.height - inset + offset.y
    val c = cut.coerceAtLeast(0f)
    moveTo(l + c, t)
    lineTo(r - c, t)
    lineTo(r, t + c)
    lineTo(r, b - c)
    lineTo(r - c, b)
    lineTo(l + c, b)
    lineTo(l, b - c)
    lineTo(l, t + c)
    close()
}

/** The chamfered outline as a Shape, for clipping a ripple or a focus ring to the button. */
val LedgerButtonShape = GenericShape { size, _ ->
    val c = size.minDimension * CHAMFER_SHARE
    moveTo(c, 0f)
    lineTo(size.width - c, 0f)
    lineTo(size.width, c)
    lineTo(size.width, size.height - c)
    lineTo(size.width - c, size.height)
    lineTo(c, size.height)
    lineTo(0f, size.height - c)
    lineTo(0f, c)
    close()
}

/** The kind's label ink; the bars and FlowButton share it. */
fun contentColor(kind: BrandButtonKind): Color = when (kind) {
    BrandButtonKind.Primary -> ENAMEL_INK
    BrandButtonKind.Secondary, BrandButtonKind.Accent -> BRONZE_INK
    BrandButtonKind.Destructive -> FsColor.ledgerDangerInk
    BrandButtonKind.Quiet -> FsColor.ledgerMetalGilt
}

private val ENAMEL = Metal(
    rim = FsGradient.pewterRim,
    seam = Color(0xFF250400),
    face = FsGradient.oxbloodEnamel,
    bevel = Color(0xD9C96459),
    lip = Color(0xE6712A1F),
)
private val BRONZE = Metal(
    rim = FsGradient.pewterRim,
    seam = Color(0xFF241000),
    face = FsGradient.bronzeFace,
    bevel = Color(0xD9DFB070),
    lip = Color(0xF2744E32),
)
private val IRON = Metal(
    rim = listOf(0f to Color(0xFFA49B93), 0.3f to Color(0xFF6C645E), 0.6f to Color(0xFF4D4642), 1f to Color(0xFF221E1C)),
    seam = Color(0xFF0B0908),
    face = listOf(0f to Color(0xFF3A3330), 0.5f to Color(0xFF2B2624), 1f to Color(0xFF1E1A18)),
    bevel = Color(0x40BEB4AA),
    lip = Color(0xE63C3632),
)
private val DISABLED = Metal(
    rim = listOf(0f to Color(0xFF8A7E74), 0.4f to Color(0xFF6A6058), 1f to Color(0xFF3E3833)),
    seam = Color(0xFF14100E),
    face = listOf(0f to Color(0xFF433934), 1f to Color(0xFF352C28)),
    bevel = Color(0x1FC8B9AA),
    lip = Color.Transparent,
)
private val ENAMEL_INK = Color(0xFFF5DBBB)
private val BRONZE_INK = Color(0xFFF8E0B8)
private val DISABLED_INK = Color(0xFF9E8F83)
private val INK_SHADOW = Color(0xE6280400)
private val RIM = 3.5.dp
private val BEVEL = 1.5.dp
private const val SHADOW_ALPHA = 0.5f
private const val CHAMFER_SHARE = 0.14f
private val PADDING = PaddingValues(horizontal = 18.dp, vertical = 8.dp)
private val QUIET_PADDING = PaddingValues(horizontal = 4.dp, vertical = 8.dp)
private val ICON_SIZE = 16.dp
private val ICON_TEXT_SIZE = 16.sp
