package gg.foreversixty.app.gear.tiers

import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.bis.SpecInfo
import gg.foreversixty.app.common.rememberHaptics
import gg.foreversixty.app.flows.FlowBandPage
import gg.foreversixty.app.model.TierRow
import gg.foreversixty.app.system.logic.ShareText
import gg.foreversixty.app.system.logic.TierRole
import gg.foreversixty.app.tiers.GearSegment
import gg.foreversixty.app.tiers.TiersFeature
import gg.foreversixty.app.tiers.logic.Tiers
import gg.foreversixty.app.tiers.ui.EqualSegments
import gg.foreversixty.app.tiers.ui.screenMargins
import kotlinx.coroutines.launch

/** Gear's segments under its bar (ruling 11): the character's list, then the tier lists. */
@Composable
fun GearSegments(segment: GearSegment, onSegment: (GearSegment) -> Unit) {
    val labels = listOf(stringResource(R.string.gear_bis), stringResource(R.string.tiers_segment))
    val haptics = rememberHaptics()
    EqualSegments(labels, GearSegment.entries.indexOf(segment), Modifier.screenMargins().padding(vertical = SEGMENT_GAP)) {
        haptics.selection()
        onSegment(GearSegment.entries[it])
    }
}

/**
 * Gear on its Tier lists segment: the role and faction chips, your spec's callout, then the file's
 * rows. [yours] is the current character's spec (null signed out); a row opens [openBis].
 */
@Composable
fun GearTiersScreen(feature: TiersFeature, yours: SpecInfo?, faction: String?, openBis: (TierRow) -> Unit, topBar: @Composable () -> Unit) {
    val scope = rememberCoroutineScope()
    val haptics = rememberHaptics()
    val context = LocalContext.current
    val res = LocalResources.current
    LaunchedEffect(feature) { feature.load() }
    var choice by remember(yours?.spec, faction) { mutableStateOf(Tiers.defaultChoice(yours, faction)) }
    FlowBandPage(topBar) {
        TierListContent(
            TierListState(feature.tiers, choice, yours?.spec),
            feature.now(),
            TierListActions(
                choose = {
                    haptics.selection()
                    choice = it
                },
                open = openBis,
                retry = { scope.launch { feature.load() } },
                share = { picked -> ShareText.send(context, ShareText.tiers(res, TierRole.of(picked.role))) },
            ),
        )
    }
}

private val SEGMENT_GAP = 8.dp
