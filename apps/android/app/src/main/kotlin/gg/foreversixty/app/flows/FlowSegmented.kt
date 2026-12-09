package gg.foreversixty.app.flows

import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.background
import gg.foreversixty.app.home.LARGE_TEXT_SCALE
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsGradient
import gg.foreversixty.app.designsystem.FsRadius
import gg.foreversixty.app.designsystem.FsTarget
import gg.foreversixty.app.designsystem.ParityItemKind
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.designsystem.parityItem

/**
 * The answer control (the mocks' `.seg.full.answer`, ledger.css `.seg`): one dark tray, a gilt
 * hairline between the segments, nothing filled before an answer; the chosen segment rises as a
 * leather face inside a gilt edge (selection is gold, never oxblood). The raid's five answers. Each
 * segment is a button in the parity inventory. From font scale 1.5 the answers stack two to a row
 * (a2). Not [enabled] (offline, locked) the tray dims, keeps the answer marked and reads as
 * disabled to TalkBack (R16).
 */
@Composable
fun FlowSegmented(labels: List<String>, selected: String?, modifier: Modifier = Modifier, enabled: Boolean = true, onPress: (Int) -> Unit) {
    val colors = ChoiceColors.of(enabled)
    val stacked = LocalDensity.current.fontScale >= LARGE_TEXT_SCALE && labels.size > STACK_COLUMNS
    val shape = RoundedCornerShape(TRAY_RADIUS)
    val rows = if (stacked) labels.withIndex().chunked(STACK_COLUMNS) else listOf(labels.withIndex().toList())
    Column(modifier.fillMaxWidth().clip(shape).background(colors.trayBrush).border(1.dp, colors.edge, shape)) {
        rows.forEachIndexed { rowIndex, row ->
            if (rowIndex > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(colors.divider))
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min)) {
                row.forEachIndexed { at, (index, label) ->
                    if (at > 0) Box(Modifier.width(1.dp).fillMaxHeight().background(colors.divider))
                    Segment(label, label == selected, enabled, colors, Modifier.weight(1f)) { onPress(index) }
                }
            }
        }
    }
}

@Composable
private fun Segment(label: String, on: Boolean, enabled: Boolean, colors: ChoiceColors, modifier: Modifier, onPress: () -> Unit) {
    Box(
        modifier
            .height(FsTarget.min)
            .parityItem(ParityItemKind.Button)
            .then(if (on) Modifier.chosenFace(colors) else Modifier)
            .clickable(enabled = enabled, role = Role.Button, onClick = onPress)
            .semantics { this.selected = on },
        contentAlignment = Alignment.Center,
    ) {
        Text(label, style = ScaledType.segment, color = if (on) colors.selectedText else colors.text, maxLines = 1)
    }
}

/**
 * The chosen segment's face, drawn 2 dp inside the segment so its bounds (and touch target) stay
 * the segment's: the raised leather in its gilt edge. The raid page's control draws the same face.
 */
internal fun Modifier.chosenFace(colors: ChoiceColors): Modifier = drawBehind {
    val inset = FACE_INSET.toPx()
    val radius = CornerRadius(FACE_RADIUS.toPx())
    val faceSize = Size(size.width - 2 * inset, size.height - 2 * inset)
    drawRoundRect(colors.selectedBrush, Offset(inset, inset), faceSize, radius)
    drawRoundRect(colors.selectedEdge, Offset(inset, inset), faceSize, radius, style = Stroke(1.dp.toPx()))
}

private val FACE_INSET = 2.dp

/** Two answers to a row when they stack. */
private const val STACK_COLUMNS = 2
private val TRAY_RADIUS = 8.dp
private val FACE_RADIUS = 6.dp

/**
 * A choice's tray, its edge and dividers, the chosen face, its gilt edge and the inks, from the
 * ledger tokens; the disabled set is the dulled one.
 */
internal data class ChoiceColors(
    val trayBrush: Brush,
    val edge: Color,
    val divider: Color,
    val selectedBrush: Brush,
    val selectedEdge: Color,
    val text: Color,
    val selectedText: Color,
) {
    companion object {
        private val TRAY = Brush.verticalGradient(*FsGradient.segmentTray.toTypedArray())
        private val FACE = Brush.verticalGradient(*FsGradient.segmentFace.toTypedArray())
        private val ENABLED = ChoiceColors(
            TRAY, FsColor.ledgerLineInset, FsColor.ledgerRuleGiltMid, FACE, FsColor.ledgerMetalGilt, FsColor.ledgerInk1, FsColor.ledgerMetalGiltHi,
        )
        private val DISABLED = ChoiceColors(
            SolidColor(FsGradient.segmentTray.last().second), FsColor.ledgerSegmentQuietEdge, FsColor.ledgerRuleGiltFaint, FACE, FsColor.ledgerLineInset, FsColor.ledgerInk3, FsColor.ledgerInk2,
        )

        fun of(enabled: Boolean): ChoiceColors = if (enabled) ENABLED else DISABLED
    }
}
