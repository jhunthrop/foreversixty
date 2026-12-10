package gg.foreversixty.app.system.offline

import gg.foreversixty.app.designsystem.screenGround
import gg.foreversixty.app.designsystem.SectionTitle
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.material3.TextButton
import androidx.compose.material3.AlertDialog
import androidx.activity.compose.BackHandler
import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.BrandButton
import gg.foreversixty.app.designsystem.BrandButtonKind
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsRadius
import gg.foreversixty.app.designsystem.FsSpace
import gg.foreversixty.app.designsystem.ScaledType
import gg.foreversixty.app.designsystem.quietCard
import gg.foreversixty.app.guild.ui.GuildTopBar
import java.time.Instant
import kotlinx.coroutines.launch

/** Everything the screen draws, so the screenshot tests draw every state without a model. */
data class OfflineDataState(
    val report: OfflineReport?,
    val keepClassesReady: Boolean,
    val wifiOnly: Boolean,
    val online: Boolean,
    val updating: Boolean,
    val note: UpdateNote?,
    val checkedAt: Instant?,
    val confirmingRemove: Boolean = false,
)

class OfflineDataActions(
    val back: () -> Unit = {},
    val keep: (Boolean) -> Unit = {},
    val wifi: (Boolean) -> Unit = {},
    val updateNow: () -> Unit = {},
    val askRemove: () -> Unit = {},
    val remove: () -> Unit = {},
    val cancelRemove: () -> Unit = {},
)

/** You › Offline data, wired to its model. */
@Composable
fun OfflineDataRoute(model: OfflineDataModel, back: () -> Unit) {
    val scope = rememberCoroutineScope()
    var confirming by remember { mutableStateOf(false) }
    BackHandler(onBack = back)
    LaunchedEffect(model) { model.load() }
    val state = OfflineDataState(
        model.report, model.keepClassesReady, model.wifiOnly, model.online, model.updating, model.note, model.checkedAt, confirming,
    )
    OfflineDataScreen(
        state,
        Instant.now(),
        OfflineDataActions(
            back = back,
            keep = { model.keepClassesReady(it) },
            wifi = { model.wifiOnly(it) },
            updateNow = { scope.launch { model.updateNow() } },
            askRemove = { confirming = true },
            remove = {
                confirming = false
                scope.launch { model.remove() }
            },
            cancelRemove = { confirming = false },
        ),
    )
}

/** The screen (spec F15.4, board F15.4). */
@Composable
fun OfflineDataScreen(state: OfflineDataState, now: Instant, actions: OfflineDataActions) {
    val copy = OfflineDataCopy(LocalResources.current)
    Column(Modifier.fillMaxSize().screenGround()) {
        GuildTopBar(stringResource(R.string.offlineData_title), actions.back)
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = FsSpace.space4).padding(top = FsSpace.space4, bottom = FsSpace.space6),
            verticalArrangement = Arrangement.spacedBy(FsSpace.space4),
        ) {
            val report = state.report
            when {
                report == null -> Unit
                report.isEmpty -> EmptyCard()
                else -> Saved(report, copy, now)
            }
            Updates(state, actions)
            UpdateButtons(state, report?.isEmpty != false, actions)
            Text(copy.footer(state.checkedAt, now), style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
    }
    if (state.confirmingRemove) RemoveDialog(actions)
}

/**
 * `Remove downloaded data?`: the sentence in the body face, 24 dp from the screen's sides, and at
 * large text the two buttons stacked at one height so neither label breaks (review round 1).
 */
@Composable
private fun RemoveDialog(actions: OfflineDataActions) {
    val large = LocalDensity.current.fontScale >= STACK_BUTTONS_SCALE
    val remove = @Composable { modifier: Modifier ->
        TextButton(actions.remove, modifier.heightIn(min = 48.dp)) {
            Text(stringResource(R.string.offlineData_removeAction), style = ScaledType.bodyStrong, color = FsColor.wipe, textAlign = TextAlign.Center)
        }
    }
    val cancel = @Composable { modifier: Modifier ->
        TextButton(actions.cancelRemove, modifier.heightIn(min = 48.dp)) {
            Text(stringResource(R.string.common_cancel), style = ScaledType.bodyStrong, color = FsColor.ledgerInk1, textAlign = TextAlign.Center)
        }
    }
    AlertDialog(
        onDismissRequest = actions.cancelRemove,
        properties = DialogProperties(usePlatformDefaultWidth = false),
        modifier = Modifier.padding(horizontal = FsSpace.space6),
        containerColor = FsColor.ledgerSurfacePanel,
        text = { Text(stringResource(R.string.offlineData_removeConfirm), style = ScaledType.body, color = FsColor.ledgerInk1) },
        confirmButton = {
            if (large) {
                Column(Modifier.fillMaxWidth()) {
                    remove(Modifier.fillMaxWidth())
                    cancel(Modifier.fillMaxWidth())
                }
            } else {
                Row {
                    cancel(Modifier)
                    remove(Modifier)
                }
            }
        },
    )
}

private const val STACK_BUTTONS_SCALE = 1.3f

@Composable
private fun Saved(report: OfflineReport, copy: OfflineDataCopy, now: Instant) {
    Column(verticalArrangement = Arrangement.spacedBy(FsSpace.space2)) {
        SectionTitle(copy.section(report))
        Card {
            report.rows.forEachIndexed { index, row ->
                if (index > 0) HorizontalDivider(color = FsColor.lineSoft)
                DataRow(iconOf(row.category), copy.title(row.category), copy.meta(row, now))
            }
        }
    }
}

@Composable
private fun EmptyCard() {
    Card {
        Column(Modifier.padding(FsSpace.space4), verticalArrangement = Arrangement.spacedBy(FsSpace.space1)) {
            Text(stringResource(R.string.offlineData_empty), style = ScaledType.bodyStrong, color = FsColor.ledgerInk1)
            Text(stringResource(R.string.offlineData_emptySub), style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
    }
}

@Composable
private fun Updates(state: OfflineDataState, actions: OfflineDataActions) {
    Column(verticalArrangement = Arrangement.spacedBy(FsSpace.space2)) {
        SectionTitle(stringResource(R.string.offlineData_updates))
        Card {
            SwitchRow(stringResource(R.string.offlineData_keep), stringResource(R.string.offlineData_keepNote), state.keepClassesReady, actions.keep)
            HorizontalDivider(color = FsColor.lineSoft)
            SwitchRow(stringResource(R.string.offlineData_wifi), stringResource(R.string.offlineData_wifiNote), state.wifiOnly, actions.wifi)
        }
    }
}

@Composable
private fun UpdateButtons(state: OfflineDataState, empty: Boolean, actions: OfflineDataActions) {
    Column(verticalArrangement = Arrangement.spacedBy(FsSpace.space2)) {
        val label = stringResource(if (state.updating) R.string.offlineData_updating else R.string.offlineData_updateNow)
        BrandButton(
            label, BrandButtonKind.Primary, actions.updateNow,
            enabled = state.online && !state.updating, height = 48.dp, leadingIcon = Icons.Filled.Refresh,
        )
        val reason = when {
            !state.online -> stringResource(R.string.offline_needsConnection, stringResource(R.string.offlineData_updateNow))
            state.note == UpdateNote.UpToDate -> stringResource(R.string.offlineData_upToDate)
            state.note == UpdateNote.Failed -> stringResource(R.string.offline_updateFailed)
            else -> null
        }
        reason?.let {
            Text(
                it, style = ScaledType.meta, color = if (state.note == UpdateNote.Failed) FsColor.wipe else FsColor.ledgerInk2,
                modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            )
        }
        // Shown on both platforms; with nothing saved it stays, disabled (review round 1).
        BrandButton(stringResource(R.string.offlineData_remove), BrandButtonKind.Destructive, actions.askRemove, enabled = !empty, height = 48.dp)
    }
}

@Composable
private fun Card(content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxWidth().quietCard(), content = content)
}

@Composable
private fun DataRow(@DrawableRes icon: Int, title: String, meta: String) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = FsSpace.space4, vertical = FsSpace.space2),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(FsSpace.space3),
    ) {
        Box(
            Modifier.size(32.dp).background(FsColor.ledgerMetalGilt.copy(alpha = TILE_ALPHA), RoundedCornerShape(FsRadius.legacyPill)),
            contentAlignment = Alignment.Center,
        ) { Icon(painterResource(icon), contentDescription = null, tint = FsColor.ledgerMetalGilt, modifier = Modifier.size(18.dp)) }
        Column(Modifier.weight(1f)) {
            Text(title, style = ScaledType.bodyStrong, color = FsColor.ledgerInk1)
            Text(meta, style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
    }
}

@Composable
private fun SwitchRow(title: String, note: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 56.dp)
            .toggleable(value = checked, role = Role.Switch, onValueChange = onChange)
            .padding(horizontal = FsSpace.space4, vertical = FsSpace.space2),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(FsSpace.space3),
    ) {
        Column(Modifier.weight(1f)) {
            Text(title, style = ScaledType.bodyStrong, color = FsColor.ledgerInk1)
            Text(note, style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
        Switch(checked = checked, onCheckedChange = null, colors = SwitchDefaults.colors(checkedTrackColor = FsColor.ledgerMetalGilt, checkedThumbColor = FsColor.ledgerSurfaceCanvas))
    }
}

@DrawableRes
private fun iconOf(category: OfflineCategory): Int = when (category) {
    OfflineCategory.Guides -> R.drawable.ic_guide
    OfflineCategory.Bis -> R.drawable.ic_shield
    OfflineCategory.Talents -> R.drawable.ic_talents
    OfflineCategory.Search -> R.drawable.ic_search
    OfflineCategory.Icons -> R.drawable.ic_grid
}

private const val TILE_ALPHA = 0.12f
