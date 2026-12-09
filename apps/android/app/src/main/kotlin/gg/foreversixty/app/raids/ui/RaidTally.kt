package gg.foreversixty.app.raids.ui

import androidx.annotation.StringRes
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.raids.logic.NotesText
import gg.foreversixty.app.raids.logic.RaidFacts
import gg.foreversixty.app.raids.logic.RosterGroups
import gg.foreversixty.app.raids.logic.RosterKind
import gg.foreversixty.app.raids.logic.SignupController

/** One figure of the tally: the answer and how many gave it. */
private data class TallyFigure(@param:StringRes val label: Int, val count: Int)

/** The roles that make up Going, in the roster's order. */
private val GOING_KINDS = setOf(RosterKind.Tanks, RosterKind.Healers, RosterKind.Dps)

/**
 * The raid page's lead (board android-3 `.tally`): Going, Late, Bench, Maybe and Can't as a compact strip
 * of figures under their names, then `5 have not answered · Ping on Discord` (the ping for an officer,
 * [onPing]). The raid's note sits under the roster ([RaidNoteCard]), so the first roles show on the first screen.
 */
@Composable
fun TallyPlate(controller: SignupController, facts: RaidFacts, onPing: (() -> Unit)? = null) {
    val roster = RosterGroups(controller.raid, controller.rosterOverrides.toMap())
    val counts = roster.groups.groupBy { it.kind }.mapValues { (_, groups) -> groups.sumOf { it.rows.size } }
    val figures = listOf(
        TallyFigure(R.string.shared_raid_answer_going, GOING_KINDS.sumOf { counts[it] ?: 0 }),
        TallyFigure(R.string.shared_raid_answer_late, counts[RosterKind.Late] ?: 0),
        TallyFigure(R.string.shared_raid_answer_bench, counts[RosterKind.Bench] ?: 0),
        TallyFigure(R.string.shared_raid_answer_maybe, counts[RosterKind.Maybe] ?: 0),
        TallyFigure(R.string.shared_raid_answer_cant, counts[RosterKind.Out] ?: 0),
    )
    Column(verticalArrangement = Arrangement.spacedBy(PLATE_GAP), modifier = Modifier.raidPrimaryCard()) {
        Row(modifier = Modifier.semantics(mergeDescendants = true) {}) {
            figures.forEach { Figure(it, Modifier.weight(1f)) }
        }
        if (roster.notSigned.isNotEmpty()) {
            NotAnsweredLine(roster.notSigned.size, onPing.takeIf { facts.showsOfficerTools })
        }
    }
}

/** A name over its figure, both at the strip's left edge (board `.tally .f`). */
@Composable
private fun Figure(figure: TallyFigure, modifier: Modifier) {
    Column(horizontalAlignment = Alignment.Start, modifier = modifier) {
        Text(stringResource(figure.label), style = ScaledType.meta, color = FsColor.ledgerInk2, maxLines = 1)
        Text("${figure.count}", style = ScaledType.stat, color = if (figure.count > 0) FsColor.ledgerInk1 else FsColor.ledgerInk3)
    }
}

/** `5 have not answered`, its count in the warning tone, and for an officer `· Ping on Discord ›`. */
@Composable
internal fun NotAnsweredLine(count: Int, onPing: (() -> Unit)?) {
    val template = stringResource(R.string.home_officer_unanswered, count)
    val figure = count.toString()
    val line = buildAnnotatedString {
        withStyle(SpanStyle(color = FsColor.ledgerWarn, fontWeight = FontWeight.SemiBold)) { append(figure) }
        append(template.removePrefix(figure))
    }
    FlowRow(verticalArrangement = Arrangement.Center, itemVerticalAlignment = Alignment.CenterVertically) {
        Text(line, style = ScaledType.body, color = FsColor.ledgerInk1)
        onPing?.let {
            Text(RaidFacts.SEPARATOR, style = ScaledType.body, color = FsColor.ledgerInk2)
            GoldLink(stringResource(R.string.push_action_mention), it, trailing = true)
        }
    }
}

/** The raid's note as the board sets it, in its own card under the roster: the text alone, its links and bold kept. */
@Composable
fun RaidNoteCard(notesHtml: String) {
    Column(Modifier.raidPrimaryCard()) {
        if (notesHtml.isBlank()) {
            Text(stringResource(R.string.raid_notesEmpty), style = ScaledType.body, color = FsColor.ledgerInk2)
        } else {
            Text(NotesText.annotated(notesHtml, FsColor.ledgerMetalGilt), style = ScaledType.body, color = FsColor.ledgerInk2)
        }
    }
}

private val PLATE_GAP = 10.dp
