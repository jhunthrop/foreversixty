package gg.foreversixty.app.reports.ui

import gg.foreversixty.app.designsystem.Label12
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import gg.foreversixty.app.R
import gg.foreversixty.app.common.ClassCrest
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsType
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.designsystem.Tag
import gg.foreversixty.app.designsystem.primaryCard
import gg.foreversixty.app.designsystem.quietCard
import gg.foreversixty.app.model.Report
import gg.foreversixty.app.reports.logic.FightRow
import gg.foreversixty.app.reports.logic.FightRows
import gg.foreversixty.app.reports.logic.MetersTarget
import gg.foreversixty.app.reports.logic.ParseRow
import gg.foreversixty.app.reports.logic.ParseTier
import gg.foreversixty.app.reports.logic.Parses
import gg.foreversixty.app.reports.logic.ParsesPhase
import gg.foreversixty.app.reports.logic.ReportsCopy

object ReportCardLayout {
    val parseRowHeight = 72.dp
    val fightRowHeight = 64.dp
    val crest = 36.dp
    val crestCap = 44.dp
    val figureSize = 20.sp
}

/** `Your parses`, the report's one primary card (spec F10.2); hidden when nobody is signed in. */
@Composable
fun ParsesCard(phase: ParsesPhase, copy: ReportsCopy, retry: () -> Unit) {
    if (phase == ParsesPhase.Hidden) return
    Column(Modifier.fillMaxWidth().primaryCard().padding(vertical = 14.dp)) {
        Label12(stringResource(R.string.report_yourParses), Modifier.padding(horizontal = 16.dp), color = FsColor.ledgerMetalGilt)
        when (phase) {
            ParsesPhase.Hidden -> Unit
            ParsesPhase.Loading -> Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                SkeletonDot(ReportCardLayout.crest)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { SkeletonBar(140.dp, 15.dp); SkeletonBar(200.dp, 12.dp) }
            }
            ParsesPhase.Failed -> ErrorRegion(stringResource(R.string.report_parsesFailed), retry)
            is ParsesPhase.Loaded -> {
                val rows = Parses.rows(phase.me)
                if (rows.isEmpty()) {
                    Text(stringResource(R.string.report_noKills), style = ScaledType.body, color = FsColor.ledgerInk1, modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp))
                }
                rows.forEachIndexed { index, row ->
                    if (index > 0) HorizontalDivider(color = FsColor.lineSoft)
                    ParseRowView(row, copy)
                }
            }
        }
    }
}

@Composable
private fun ParseRowView(row: ParseRow, copy: ReportsCopy) {
    val label = copy.parseLabel(row)
    val stacked = isLargeText()
    Row(
        Modifier.fillMaxWidth().heightIn(min = ReportCardLayout.parseRowHeight).padding(horizontal = 16.dp, vertical = 10.dp)
            .clearAndSetSemantics { contentDescription = label },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ClassCrest(row.className, scaledSize(ReportCardLayout.crest, ReportCardLayout.crestCap))
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(row.fight.encounter, style = ScaledType.bodyStrong.copy(fontWeight = FontWeight.Bold), color = FsColor.ledgerInk1)
            Text(copy.parseMeta(row), style = ScaledType.meta, color = FsColor.ledgerInk2)
            if (row.fight.newBest) Row(Modifier.padding(top = 4.dp)) { Tag(stringResource(R.string.report_newBest), FsColor.ledgerMetalGilt) }
            if (stacked) Figure(row, copy, Alignment.Start)
        }
        if (!stacked) Figure(row, copy, Alignment.End)
    }
}

/** `712 DPS` in mono 20, the parse number in its ladder colour and `percentile` under it. */
@Composable
private fun Figure(row: ParseRow, copy: ReportsCopy, alignment: Alignment.Horizontal) {
    val fight = row.fight
    Column(horizontalAlignment = alignment) {
        Text(
            buildAnnotatedString {
                append(Parses.figure(fight.value))
                withStyle(SpanStyle(fontSize = ScaledType.meta.fontSize, color = FsColor.ledgerInk2)) { append(" " + copy.unit(fight.unit)) }
            },
            style = ScaledType.tabular.copy(fontSize = ReportCardLayout.figureSize), color = FsColor.ledgerInk1,
        )
        fight.percentile?.let { percentile ->
            Text(
                buildAnnotatedString {
                    withStyle(SpanStyle(color = parseColor(ParseTier.of(percentile)), fontFamily = ScaledType.tabular.fontFamily, fontFeatureSettings = ScaledType.tabular.fontFeatureSettings, fontWeight = FontWeight.Bold)) {
                        append(gg.foreversixty.app.raids.ui.ordinal(percentile))
                    }
                    append(" " + stringResource(R.string.report_percentile))
                },
                style = ScaledType.meta, color = FsColor.ledgerInk2,
            )
        }
    }
}

/** `Fights`: every boss pull, each zone's trash as one row, and the boss-pull count (spec F10.2). */
@Composable
fun FightsCard(report: Report, copy: ReportsCopy, open: (MetersTarget) -> Unit) {
    val rows = FightRows.of(report)
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val count = copy.bossPulls(FightRows.bossPulls(report))
        // Largest text: the label sits over the count, and the count never splits.
        if (isLargeText()) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Label12(stringResource(R.string.report_fights))
                Text(count, style = FsType.label, color = FsColor.ledgerInk2, maxLines = 1, softWrap = false)
            }
        } else {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Label12(stringResource(R.string.report_fights), Modifier.weight(1f))
                Label12(count)
            }
        }
        if (rows.isEmpty()) return@Column
        Column(Modifier.fillMaxWidth().quietCard()) {
            rows.forEachIndexed { index, row ->
                if (index > 0) HorizontalDivider(color = FsColor.lineSoft)
                when (row) {
                    is FightRow.Boss -> FightRowView(
                        copy.bossTitle(row.fight, row.pull), copy.bossMeta(row), if (row.fight.kill) FsColor.kill else FsColor.wipe, copy.bossLabel(row),
                        if (row.inProgress) null else { { open(MetersTarget.Pull(row.fight, row.pull)) } },
                    )
                    is FightRow.Trash -> FightRowView(
                        copy.trashTitle(row.group.zone), copy.trashMeta(row), FsColor.ledgerInk2, copy.trashLabel(row),
                    ) { open(MetersTarget.Trash(row.group)) }
                    is FightRow.LoosePull -> FightRowView(copy.looseTitle(), copy.looseMeta(row), FsColor.ledgerInk2, null) { open(MetersTarget.Pull(row.fight)) }
                }
            }
        }
    }
}

@Composable
private fun FightRowView(title: String, meta: String, dot: Color, label: String?, open: (() -> Unit)?) {
    val hint = stringResource(R.string.report_a11y_showsMeters)
    val words = label ?: "$title, $meta"
    val large = isLargeText()
    val tap = if (open != null) Modifier.clickable(onClickLabel = hint, onClick = open) else Modifier
    Row(
        Modifier.fillMaxWidth().then(tap).heightIn(min = ReportCardLayout.fightRowHeight).padding(horizontal = 16.dp, vertical = 10.dp)
            .clearAndSetSemantics {
                contentDescription = words
                if (open != null) onClick(hint) { open(); true }
            },
        // Largest text: the dot and chevron centre on the first line, not the whole row.
        verticalAlignment = if (large) Alignment.Top else Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        val line = if (large) Modifier.height(firstLine(ScaledType.bodyStrong)) else Modifier
        Box(line, contentAlignment = Alignment.Center) { OutcomeDot(dot) }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = ScaledType.bodyStrong, color = FsColor.ledgerInk1)
            Text(meta, style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
        if (open != null) Box(line, contentAlignment = Alignment.Center) { Chevron(scaledSize(24.dp, ReportsLayout.glyphCap)) }
    }
}
