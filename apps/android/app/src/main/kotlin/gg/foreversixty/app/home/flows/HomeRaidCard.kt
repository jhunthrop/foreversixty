package gg.foreversixty.app.home.flows

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.OrnatePlate
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsFont
import gg.foreversixty.app.designsystem.FsSpace
import gg.foreversixty.app.designsystem.FsType
import gg.foreversixty.app.designsystem.PanelFrame
import gg.foreversixty.app.designsystem.panel
import gg.foreversixty.app.flows.ClockPart
import gg.foreversixty.app.flows.FlowNote
import gg.foreversixty.app.flows.FlowRow
import gg.foreversixty.app.flows.FlowTally
import gg.foreversixty.app.flows.FlowTallyLine
import gg.foreversixty.app.flows.lineBox
import gg.foreversixty.app.common.FactionText
import gg.foreversixty.app.raids.ui.GoldLink
import gg.foreversixty.app.raids.ui.NotAnsweredLine

/**
 * The raid card on raid day (spec F1, round 5; board android-1): the lead panel, ornate on the cave.
 * Under a day to the pull it is the board's plate: the guild with its faction crest, `Onyxia's Lair
 * tonight`, the big `4 h 12 min` to the pull beside who has signed, who the answer is for, the five
 * answers with Late's minutes under them, the four meters, what is not ready, and for an officer
 * `5 have not answered · Ping on Discord ›` with the applicants.
 */
@Composable
fun HomeRaidCard(raid: RaidCardModel, actions: HomeActions) {
    LeadPanel {
        val plate = raid.plate
        if (plate != null) PlateHead(plate) else CardHead(raid)
        (raid.who ?: raid.me)?.let { Text(it, style = FsType.small, color = FsColor.ledgerInk1, modifier = Modifier.padding(top = FsSpace.space3)) }
        RaidAnswers(raid, actions, Modifier.padding(top = FsSpace.space2), LateChipsStyle.Asked)
        // Row 2: the meters against a target, else the plain counts (`Healers 6`), never nothing.
        val tallyTop = Modifier.padding(top = TALLY_TOP)
        if (raid.tally.any { it.want != null }) FlowTally(raid.tally, tallyTop) else FlowTallyLine(raid.tally, tallyTop)
        raid.ready?.let { ready ->
            HorizontalDivider(Modifier.padding(top = TALLY_TOP), color = FsColor.lineWarm)
            FlowRow(ready.title, ready.sub, slim = true, last = true, onClick = { actions.onReady(raid.raidId) })
        }
        val unanswered = plate?.unanswered
        if (unanswered != null) {
            HorizontalDivider(Modifier.padding(vertical = TALLY_TOP), color = FsColor.lineWarm)
            NotAnsweredLine(unanswered) { actions.onPreviewMention(raid.raidId) }
            // Round 4: the applicants are a link to Applications, as the footer's ping is.
            raid.officer?.applicants?.let { GoldLink(it, actions.onApplicants, trailing = true) }
        } else {
            raid.officer?.let { Column(Modifier.padding(top = FsSpace.space1)) { RaidOfficerItems(raid.raidId, it, actions) } }
        }
    }
}

/** The plate's head: the faction and its crest (the guild is in Home's head), the zone tonight, the countdown beside who has signed. */
@Composable
private fun PlateHead(plate: RaidPlate) {
    FactionText(plate.head, FsType.small, FsColor.ledgerInk2)
    Text(plate.title, style = HOME_CARD_TITLE, color = FsColor.ledgerInk1, modifier = Modifier.semantics { heading() })
    Row(Modifier.fillMaxWidth().padding(top = FsSpace.space2), verticalAlignment = Alignment.Bottom) {
        Column(Modifier.weight(1f)) {
            Text(plate.countdown, style = PLATE_CLOCK, color = FsColor.ledgerInk1)
            Text(plate.toPull, style = FsType.small, color = FsColor.ledgerInk2)
        }
        Text(plate.signed, style = FsType.small, color = FsColor.ledgerInk1)
    }
    HorizontalDivider(Modifier.padding(top = TALLY_TOP), color = FsColor.lineWarm)
}

/** The card's head a day or more out: the zone, the guild and the time, the clock. */
@Composable
private fun CardHead(raid: RaidCardModel) {
    Text(raid.zone, style = HOME_CARD_TITLE, color = FsColor.ledgerInk1, modifier = Modifier.semantics { heading() })
    Text(raid.place, style = FsType.small, color = FsColor.ledgerInk1)
    Clock(raid.clock, raid.clockLabel, Modifier.padding(top = FsSpace.space2))
}

/** The raid while it runs: the green dot, the guild and zone, the pull and your answer, Open raid night. */
@Composable
fun HomeRaidLive(live: RaidLiveModel, actions: HomeActions) {
    LeadPanel {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(LIVE_DOT).background(FsColor.kill, CircleShape))
            Spacer(Modifier.width(FsSpace.space2))
            Text(live.eyebrow, style = FsType.bodyStrong, color = FsColor.ledgerInk1)
        }
        FlowNote(live.line, Modifier.padding(top = FsSpace.space2), color = FsColor.ledgerInk1)
        Text(
            stringResource(R.string.home_live_open),
            style = FsType.bodyStrong,
            color = FsColor.ledgerMetalGilt,
            modifier = Modifier.padding(top = FsSpace.space2).clickable(role = Role.Button) { actions.onRaidNight(live.raidId) },
        )
    }
}

/** The lead panel: the ornate plate over the cave. */
@Composable
private fun LeadPanel(content: @Composable ColumnScope.() -> Unit) {
    OrnatePlate(content = content)
}

/** `02 hours  48 min`, read aloud as one timer. */
@Composable
private fun Clock(parts: List<ClockPart>, label: String, modifier: Modifier) {
    if (parts.isEmpty()) return
    Row(
        modifier.semantics(mergeDescendants = true) {}.clearAndSetSemantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(CLOCK_GAP),
    ) {
        parts.forEach { part ->
            Column {
                Text(part.value, style = CLOCK, color = FsColor.ledgerInk1, modifier = Modifier.lineBox(CLOCK.lineHeight))
                Text(part.unit, style = UNIT, color = FsColor.ledgerInk2)
            }
        }
    }
}

private val TALLY_TOP = 14.dp
private val CLOCK_GAP = 18.dp
private val LIVE_DOT = 8.dp
private val CLOCK = FsType.countdown
/** The plate's `4 h 12 min` in the display face (board android-1). */
private val PLATE_CLOCK = FsType.countdown.copy(fontFamily = FsFont.title, fontWeight = FontWeight.Normal)
private val UNIT = FsType.figureUnit
