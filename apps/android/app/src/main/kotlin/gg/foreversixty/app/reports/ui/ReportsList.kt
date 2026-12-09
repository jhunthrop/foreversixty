package gg.foreversixty.app.reports.ui

import gg.foreversixty.app.designsystem.SectionTitle
import gg.foreversixty.app.common.SavedAnswerStrip
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import gg.foreversixty.app.R
import gg.foreversixty.app.common.ClassCrest
import gg.foreversixty.app.common.OfflineStamp
import gg.foreversixty.app.designsystem.BrandButton
import gg.foreversixty.app.designsystem.BrandButtonKind
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsType
import gg.foreversixty.app.designsystem.FsRadius
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.designsystem.Tag
import gg.foreversixty.app.designsystem.pillSurface
import gg.foreversixty.app.designsystem.quietCard
import gg.foreversixty.app.model.ReportRow
import gg.foreversixty.app.reports.logic.ReportState
import gg.foreversixty.app.reports.logic.Reports
import gg.foreversixty.app.reports.logic.ReportsContent
import gg.foreversixty.app.reports.logic.ReportsCopy
import gg.foreversixty.app.reports.logic.ReportsPhase
import gg.foreversixty.app.reports.logic.ReportsViewer
import gg.foreversixty.app.reports.logic.Visibility
import java.time.Instant
import java.time.ZoneId

/** What the list hands back to its screen. */
data class ReportsListActions(
    val back: () -> Unit = {},
    val refresh: () -> Unit = {},
    val open: (ReportRow) -> Unit = {},
    val loadMore: () -> Unit = {},
    val getCompanion: () -> Unit = {},
    val signIn: () -> Unit = {},
)

object ReportsLayout {
    val rowHeight = 68.dp
    val crest = 36.dp
    val crestCap = 44.dp
    val glyph = 16.dp
    val glyphCap = 24.dp
    const val SKELETON_ROWS = 4
}

/** F10.1 as drawn from a phase: stateless, so screenshots drive every state. */
@Composable
fun ReportsList(
    phase: ReportsPhase,
    pageFailed: Boolean,
    viewer: ReportsViewer,
    now: Instant,
    actions: ReportsListActions = ReportsListActions(),
    zone: ZoneId = ZoneId.systemDefault(),
) {
    val copy = ReportsCopy(LocalResources.current, zone)
    Column(Modifier.fillMaxWidth().padding(bottom = 24.dp)) {
        ReportsBar(stringResource(R.string.reports_title), stringResource(R.string.tab_home), actions.back, BarAction.refresh(actions.refresh))
        when (phase) {
            ReportsPhase.Loading -> Skeleton()
            ReportsPhase.Failed -> ErrorRegion(stringResource(R.string.reports_failed), actions.refresh)
            ReportsPhase.SignedOut -> Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(stringResource(R.string.reports_signedOut), style = ScaledType.lead, color = FsColor.ledgerInk1)
                BrandButton(stringResource(R.string.signin_button), BrandButtonKind.Primary, actions.signIn)
            }
            is ReportsPhase.Loaded -> {
                phase.content.offlineSince?.let { SavedAnswerStrip(OfflineStamp.format(it, now, zone), phase.content.stale, actions.refresh) }
                Loaded(phase.content, pageFailed, viewer, now, copy, actions)
            }
        }
    }
}

@Composable
private fun Loaded(content: ReportsContent, pageFailed: Boolean, viewer: ReportsViewer, now: Instant, copy: ReportsCopy, actions: ReportsListActions) {
    if (content.rows.isEmpty()) {
        Column(Modifier.padding(16.dp).fillMaxWidth().quietCard().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text(stringResource(R.string.reports_empty), style = ScaledType.body, color = FsColor.ledgerInk1)
            BrandButton(stringResource(R.string.reports_getCompanion), BrandButtonKind.Secondary, actions.getCompanion, height = 48.dp, fill = false)
        }
        return
    }
    val sections = Reports.sections(content.rows, now)
    Column(Modifier.padding(horizontal = 16.dp).padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
        Section(stringResource(R.string.reports_thisWeek), sections.thisWeek, viewer, now, copy, actions)
        Section(stringResource(R.string.reports_earlier), sections.earlier, viewer, now, copy, actions)
        Footer(content, pageFailed, actions)
        Text(stringResource(R.string.reports_footer), style = ScaledType.meta, color = FsColor.ledgerInk2)
    }
}

@Composable
private fun Section(title: String, rows: List<ReportRow>, viewer: ReportsViewer, now: Instant, copy: ReportsCopy, actions: ReportsListActions) {
    if (rows.isEmpty()) return
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        SectionTitle(title)
        Column(Modifier.fillMaxWidth().quietCard()) {
            rows.forEachIndexed { index, row ->
                if (index > 0) HorizontalDivider(color = FsColor.lineSoft)
                ReportRowView(row, viewer, now, copy, actions.open)
            }
        }
    }
}

@Composable
private fun Footer(content: ReportsContent, pageFailed: Boolean, actions: ReportsListActions) {
    when {
        pageFailed -> Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text(stringResource(R.string.reports_failed), style = ScaledType.meta, color = FsColor.wipe, modifier = Modifier.weight(1f))
            BrandButton(stringResource(R.string.common_tryAgain), BrandButtonKind.Secondary, actions.loadMore, height = 48.dp, fill = false)
        }
        content.hasMorePages && content.offlineSince == null -> {
            // The 56 dp spinner row loads the next page as it scrolls into view.
            LaunchedEffect(content.page) { actions.loadMore() }
            Box(Modifier.fillMaxWidth().heightIn(min = 56.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = FsColor.ledgerMetalGilt, modifier = Modifier.size(24.dp), strokeWidth = 2.dp)
            }
        }
    }
}

/** One report (68 dp min): crest, name, meta, the state tag, the visibility glyph and a chevron. */
@Composable
fun ReportRowView(row: ReportRow, viewer: ReportsViewer, now: Instant, copy: ReportsCopy, open: (ReportRow) -> Unit) {
    val label = copy.rowLabel(row, now)
    val modifier = Modifier.fillMaxWidth().clickable { open(row) }.heightIn(min = ReportsLayout.rowHeight)
        .padding(horizontal = 16.dp, vertical = 12.dp).clearAndSetSemantics { contentDescription = label }
    if (isLargeText()) LargeReportRow(row, viewer, now, copy, modifier) else DefaultReportRow(row, viewer, now, copy, modifier)
}

@Composable
private fun DefaultReportRow(row: ReportRow, viewer: ReportsViewer, now: Instant, copy: ReportsCopy, modifier: Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        ClassCrest(Reports.crestClass(row, viewer), ReportsLayout.crest)
        Words(row, now, copy, Modifier.weight(1f))
        copy.stateTag(ReportState.of(row.status))?.let { StateTag(ReportState.of(row.status), it) }
        VisibilityGlyph(Visibility.of(row.visibility))
        Chevron(24.dp)
    }
}

/**
 * Largest text: crest and glyph grow to their caps, the tag (with the glyph beside it) drops under
 * the words, and the chevron centres on the first line. A row with no tag keeps its glyph by the chevron.
 */
@Composable
private fun LargeReportRow(row: ReportRow, viewer: ReportsViewer, now: Instant, copy: ReportsCopy, modifier: Modifier) {
    val state = ReportState.of(row.status)
    val tag = copy.stateTag(state)
    val glyph = scaledSize(ReportsLayout.glyph, ReportsLayout.glyphCap)
    Row(modifier, verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        ClassCrest(Reports.crestClass(row, viewer), scaledSize(ReportsLayout.crest, ReportsLayout.crestCap))
        Column(Modifier.weight(1f)) {
            Words(row, now, copy, Modifier)
            if (tag != null) {
                Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    StateTag(state, tag)
                    VisibilityGlyph(Visibility.of(row.visibility), glyph)
                }
            }
        }
        Row(Modifier.height(firstLine(ScaledType.bodyStrong)), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (tag == null) VisibilityGlyph(Visibility.of(row.visibility), glyph)
            Chevron(glyph)
        }
    }
}

@Composable
private fun Words(row: ReportRow, now: Instant, copy: ReportsCopy, modifier: Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(Reports.name(row), style = ScaledType.bodyStrong, color = FsColor.ledgerInk1)
        Text(copy.rowMeta(row, now), style = ScaledType.meta, color = FsColor.ledgerInk2)
    }
}

@Composable
fun Chevron(size: Dp) {
    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = FsColor.ledgerInk2, modifier = Modifier.size(size))
}

@Composable
private fun StateTag(state: ReportState, text: String) {
    when (state) {
        ReportState.Live -> LiveTag(text)
        ReportState.Processing -> Tag(text, FsColor.ledgerMetalGilt)
        ReportState.Failed -> Tag(text, FsColor.wipe)
        ReportState.Done -> Unit
    }
}

/** The live tag: the kill-green pill led by its 7 dp dot (spec F10.1). */
@Composable
private fun LiveTag(text: String) {
    val shape = RoundedCornerShape(FsRadius.legacyPill)
    Row(
        Modifier.heightIn(min = 22.dp).pillSurface(FsColor.kill.copy(alpha = TAG_FILL), FsColor.kill.copy(alpha = TAG_LINE), shape)
            .padding(horizontal = 8.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Box(Modifier.size(7.dp).background(FsColor.kill, CircleShape))
        Text(text, style = FsType.label, color = FsColor.kill)
    }
}

/** The shared Tag's ground and border alphas. */
private const val TAG_FILL = 0.12f
private const val TAG_LINE = 0.35f

/** F10.7: four rows at their real height. */
@Composable
private fun Skeleton() {
    Column(Modifier.padding(horizontal = 16.dp).padding(top = 8.dp).clearAndSetSemantics {}, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        SectionTitle(stringResource(R.string.reports_thisWeek))
        Column(Modifier.fillMaxWidth().quietCard()) {
            repeat(ReportsLayout.SKELETON_ROWS) { index ->
                if (index > 0) HorizontalDivider(color = FsColor.lineSoft)
                Row(
                    Modifier.fillMaxWidth().height(ReportsLayout.rowHeight).padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    SkeletonDot(ReportsLayout.crest)
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { SkeletonBar(180.dp, 14.dp); SkeletonBar(120.dp, 11.dp) }
                }
            }
        }
    }
}
