package gg.foreversixty.app.raids.ui

import androidx.annotation.StringRes
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.raids.logic.NotesText
import gg.foreversixty.app.raids.logic.RaidChip
import gg.foreversixty.app.raids.logic.RaidFacts
import gg.foreversixty.app.raids.logic.RosterGroups
import gg.foreversixty.app.raids.logic.RosterKind
import gg.foreversixty.app.raids.logic.SignupController

/** One figure of the tally: the answer and how many gave it. */
private data class TallyFigure(@param:StringRes val label: Int, val count: Int)

/** The roles that make up Going, in the roster's order. */
private val GOING_KINDS = setOf(RosterKind.Tanks, RosterKind.Healers, RosterKind.Dps)

/**
 * The raid page's lead (board android-3 `.tally`): the meter and `24 of 40 signed up`, then Going,
 * Late, Bench, Maybe and Can't as figures, `n have not answered`, and the raid's note.
 */
@Composable
fun TallyPlate(controller: SignupController, facts: RaidFacts) {
    val roster = RosterGroups(controller.raid, controller.rosterOverrides.toMap())
    val counts = roster.groups.groupBy { it.kind }.mapValues { (_, groups) -> groups.sumOf { it.rows.size } }
    val figures = listOf(
        TallyFigure(R.string.shared_raid_answer_going, GOING_KINDS.sumOf { counts[it] ?: 0 }),
        TallyFigure(R.string.shared_raid_answer_late, counts[RosterKind.Late] ?: 0),
        TallyFigure(R.string.shared_raid_answer_bench, counts[RosterKind.Bench] ?: 0),
        TallyFigure(R.string.shared_raid_answer_maybe, counts[RosterKind.Maybe] ?: 0),
        TallyFigure(R.string.shared_raid_answer_cant, counts[RosterKind.Out] ?: 0),
    )
    Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.raidPrimaryCard()) {
        CountBlock(facts, muted = facts.chip == RaidChip.Cancelled, ink = FsColor.ledgerInk2)
        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.semantics(mergeDescendants = true) {}) {
            figures.forEach { Figure(it, Modifier.weight(1f)) }
        }
        if (roster.notSigned.isNotEmpty()) {
            Text(stringResource(R.string.home_officer_unanswered, roster.notSigned.size), style = ScaledType.meta, color = FsColor.ledgerWarn)
        }
        TallyNote(controller.raid.notesHtml)
    }
}

@Composable
private fun Figure(figure: TallyFigure, modifier: Modifier) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = modifier) {
        Text("${figure.count}", style = ScaledType.stat, color = if (figure.count > 0) FsColor.ledgerInk1 else FsColor.ledgerInk3)
        Text(stringResource(figure.label), style = ScaledType.meta, color = FsColor.ledgerInk2, maxLines = 1)
    }
}

@Composable
private fun TallyNote(notesHtml: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(stringResource(R.string.raid_notes), style = ScaledType.bodyStrong, color = FsColor.ledgerMetalGilt, modifier = Modifier.semantics { heading() })
        if (notesHtml.isBlank()) {
            Text(stringResource(R.string.raid_notesEmpty), style = ScaledType.body, color = FsColor.ledgerInk2)
        } else {
            Text(NotesText.annotated(notesHtml, FsColor.ledgerMetalGilt), style = ScaledType.body, color = FsColor.ledgerInk1)
        }
    }
}
