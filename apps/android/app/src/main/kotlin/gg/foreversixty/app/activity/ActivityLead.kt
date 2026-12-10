package gg.foreversixty.app.activity

import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import gg.foreversixty.app.bis.bundledSpecCatalog
import gg.foreversixty.app.flows.FlowLead
import gg.foreversixty.app.items.ItemLook
import gg.foreversixty.app.model.ActivityRow

/**
 * An Activity row's lead, on the tab and on Home's New for you and Last night alike: the class crest
 * for a row about a class ([Activity.crestClass]), else the server's game icon (the item, the
 * instance, the pocketwatch).
 */
@Composable
fun activityLead(row: ActivityRow, build: String?): FlowLead {
    val context = LocalContext.current
    val specs = remember(context) { bundledSpecCatalog(context) }
    return Activity.crestClass(row, specs)?.let { FlowLead.Crest(it) }
        ?: lootLead(row, build)
        ?: FlowLead.Icon(row.icon, build)
}

/** A row about an item (loot, a drop) shows its icon in the item's quality ring, as every item does. */
private fun lootLead(row: ActivityRow, build: String?): FlowLead? {
    val item = row.segments?.firstOrNull { it.style == ITEM_STYLE && it.quality != null } ?: return null
    if (build == null) return null
    return FlowLead.Item(ItemLook(item.itemId ?: 0, item.text, item.quality, row.icon), build)
}

private const val ITEM_STYLE = "item"

