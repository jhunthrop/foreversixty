package gg.foreversixty.app.items

import gg.foreversixty.app.designsystem.Label12
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.BrandButton
import gg.foreversixty.app.designsystem.BrandButtonKind
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.FsRadius
import gg.foreversixty.app.designsystem.GameColors
import gg.foreversixty.app.designsystem.ScaledType

/** The sheet's phases: the fallback header while the static files load, then the model. */
sealed interface ItemTooltipPhase {
    data object Loading : ItemTooltipPhase
    data class Loaded(val model: ItemTooltipModel) : ItemTooltipPhase
    data object Failed : ItemTooltipPhase
}

/**
 * The item tooltip as a bottom sheet (spec F2.6), opening partly expanded and dragging to full.
 * It reads only the build's static files, cached per build, so it needs no API request.
 */
/**
 * Opens the item page (Search, F12.4) from the sheet's `More about this item` row. The app shell
 * provides it while the `search` switch is on; null otherwise, and the row is not drawn.
 */
val LocalItemPageOpener = staticCompositionLocalOf<((ItemLook) -> Unit)?> { null }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ItemTooltipSheet(request: ItemTooltipRequest, catalog: ItemCatalog, onDismiss: () -> Unit) {
    val res = LocalResources.current
    var phase by remember(request) { mutableStateOf<ItemTooltipPhase>(ItemTooltipPhase.Loading) }
    var attempt by remember(request) { mutableIntStateOf(0) }
    LaunchedEffect(request, attempt) {
        phase = ItemTooltipPhase.Loading
        val sources = catalog.sources(request)
        phase = if (sources == null) ItemTooltipPhase.Failed else ItemTooltipPhase.Loaded(ItemTooltipModel.build(request, sources, res))
    }
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = false),
        containerColor = FsColor.ledgerSurfacePanel,
    ) {
        val opener = LocalItemPageOpener.current
        val more = opener?.let { open ->
            { look: ItemLook ->
                onDismiss()
                open(look)
            }
        }
        ItemTooltipContent(request, phase, retry = { attempt++ }, onMore = more)
    }
}

/** The sheet's body, pure over its phase so the screenshot tests draw it directly. */
@Composable
fun ItemTooltipContent(
    request: ItemTooltipRequest,
    phase: ItemTooltipPhase,
    retry: () -> Unit = {},
    onMore: ((ItemLook) -> Unit)? = null,
) {
    Column(
        Modifier.fillMaxWidth().background(FsColor.ledgerSurfacePanel).verticalScroll(rememberScrollState())
            .padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        val fallbackMeta = ItemQuality(request.fallback.quality).name?.let { stringResource(it) }.orEmpty()
        when (phase) {
            ItemTooltipPhase.Loading -> {
                Header(request.fallback, fallbackMeta, request.build)
                Text(stringResource(R.string.items_loading), style = ScaledType.meta, color = FsColor.ledgerInk2)
            }
            ItemTooltipPhase.Failed -> {
                Header(request.fallback, fallbackMeta, request.build)
                Text(stringResource(R.string.items_failed), style = ScaledType.body, color = FsColor.wipe)
                BrandButton(stringResource(R.string.common_tryAgain), BrandButtonKind.Secondary, retry, height = 48.dp, fill = false, leadingIcon = Icons.Filled.Refresh)
            }
            is ItemTooltipPhase.Loaded -> {
                Loaded(phase.model, request.build)
                if (onMore != null && phase.model.known) MoreAboutRow { onMore(phase.model.look) }
            }
        }
    }
}

@Composable
private fun Loaded(model: ItemTooltipModel, build: String) {
    // The panel opens with the name, as the game's tooltip does; the header does not repeat it.
    Header(model.look, model.headerMeta, build, showsName = false)
    ItemTooltipPanel(model)
    model.source?.let { source ->
        Column(Modifier.semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Label12(stringResource(R.string.tooltip_source))
            Text(source, style = ScaledType.body, color = FsColor.ledgerInk1)
        }
    }
    if (model.pickFooter != null || model.alternatives.isNotEmpty()) {
        Column {
            Label12(stringResource(R.string.tooltip_nextBest))
            Spacer(Modifier.height(8.dp))
            if (model.alternatives.isEmpty()) {
                Text(stringResource(R.string.tooltip_nothingElse), style = ScaledType.meta, color = FsColor.ledgerInk2)
            }
            model.alternatives.forEach { alt ->
                Row(
                    Modifier.fillMaxWidth().padding(vertical = 10.dp).semantics(mergeDescendants = true) {},
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    ItemIcon(alt.look.icon, alt.look.quality, build, 36.dp)
                    Column {
                        Text(alt.look.name ?: stringResource(R.string.items_notInData), style = ScaledType.body, color = ItemQuality(alt.look.quality).text)
                        Text(alt.meta, style = ScaledType.meta, color = FsColor.ledgerInk2)
                        alt.source?.let { Text(it, style = ScaledType.meta, color = FsColor.ledgerInk2) }
                    }
                }
                HorizontalDivider(color = FsColor.lineSoft)
            }
        }
    }
    model.pickFooter?.let { Text(it, style = ScaledType.meta, color = FsColor.ledgerInk2) }
}

/** `More about this item`: opens the item page (spec §3.1, F12.4). */
@Composable
private fun MoreAboutRow(onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable(role = Role.Button, onClick = onClick)
            .semantics(mergeDescendants = true) {},
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(stringResource(R.string.itemPage_moreAbout), style = ScaledType.bodyStrong, color = FsColor.ledgerMetalGilt, modifier = Modifier.weight(1f))
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = FsColor.ledgerInk2)
    }
}

@Composable
private fun Header(look: ItemLook, meta: String, build: String, showsName: Boolean = true) {
    Row(
        Modifier.semantics(mergeDescendants = true) { heading() },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ItemIcon(look.icon, look.quality, build, 56.dp)
        Column {
            if (showsName) {
                Text(look.name ?: stringResource(R.string.items_notInData), style = ScaledType.sec, color = ItemQuality(look.quality).text)
            }
            Text(meta, style = ScaledType.meta, color = FsColor.ledgerInk2)
        }
    }
}

/**
 * The game-tooltip panel: near-black, `#3a4256` hairline, the client's line order. [footer] closes
 * it under the client's lines (the Gear sheet's gain, as an addon writes its line into the tooltip).
 */
@Composable
fun ItemTooltipPanel(model: ItemTooltipModel, modifier: Modifier = Modifier, footer: (@Composable () -> Unit)? = null) {
    val shape = RoundedCornerShape(FsRadius.legacyControl)
    Column(
        modifier.fillMaxWidth().background(GameColors.tooltipPanel, shape).border(1.dp, GameColors.iconLine, shape)
            .padding(horizontal = 14.dp, vertical = 12.dp).semantics(mergeDescendants = true) {},
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(
            model.look.name ?: stringResource(R.string.items_notInData),
            style = ScaledType.tooltip.copy(fontWeight = FontWeight.Bold, fontSize = 17.sp),
            color = ItemQuality(model.look.quality).text,
        )
        if (!model.known) Line(stringResource(R.string.items_notInData), FsColor.ledgerInk2)
        model.binds?.let { Line(it) }
        if (model.unique) Line(stringResource(R.string.tooltip_unique))
        if (model.slotName != null || model.typeName != null) Split(model.slotName.orEmpty(), model.typeName.orEmpty())
        model.armor?.let { Line(it) }
        val damage = model.weaponDamage
        val speed = model.weaponSpeed
        if (damage != null && speed != null) Split(damage, speed)
        model.weaponDps?.let { Line(it) }
        model.stats.forEach { Line(it) }
        // The client's order: requirements, then the green Equip and Use lines, then the set.
        model.requiresLevel?.let {
            Spacer(Modifier.height(4.dp))
            Line(it)
        }
        model.equipLines.forEach { Line(it, FsColor.parseGreen) }
        model.effect?.let { Line(it, FsColor.parseGreen) }
        model.setName?.let {
            Spacer(Modifier.height(4.dp))
            Line(it, FsColor.parseGold)
            model.setBonuses.forEach { bonus -> Line(bonus, FsColor.ledgerInk2) }
        }
        model.itemLevel?.let { Line(it, FsColor.parseGold) }
        footer?.invoke()
    }
}

/** A left and right pair on one line, wrapping to two lines when the text is large. */
@Composable
private fun Split(left: String, right: String) {
    FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(left, style = ScaledType.tooltip, color = FsColor.ledgerInk1)
        Text(right, style = ScaledType.tooltip, color = FsColor.ledgerInk1)
    }
}

@Composable
private fun Line(text: String, color: Color = FsColor.ledgerInk1) {
    Text(text, style = ScaledType.tooltip, color = color)
}

