package gg.foreversixty.app.tiers.logic

import android.content.res.Resources
import gg.foreversixty.app.R
import gg.foreversixty.app.system.logic.TierRole
import gg.foreversixty.app.bis.SpecInfo
import gg.foreversixty.app.model.TierList
import gg.foreversixty.app.model.TierRow
import gg.foreversixty.app.model.TiersFile
import java.util.Locale

/** Which list the tier segment shows: a role (`dps`, `tank`, `healer`) and a faction. */
data class TierChoice(val role: String, val faction: String) {
    companion object {
        const val DPS = "dps"
        const val TANK = "tank"
        const val HEALER = "healer"
        const val HORDE = "horde"
        const val ALLIANCE = "alliance"
        val roles = listOf(DPS, TANK, HEALER)
        val factions = listOf(HORDE, ALLIANCE)
    }
}

/** A tier letter's colour (spec §4 tier chip): S legendary, A epic, B rare, C uncommon, D muted. */
enum class TierTone { Legendary, Epic, Rare, Uncommon, Muted }

/** One drawn row: the file's row, its gap words (`≈ −7.5%` on a tie) and whether it is your spec. */
data class TierRowModel(val row: TierRow, val gap: String, val tone: TierTone?, val isYours: Boolean)

/** The callout (spec F9.4): your spec's row and the list's race line under it. */
data class TierCallout(val row: TierRow, val note: String?)

/** F9.4's rules. Order, gaps and letters are the file's (the web's `rankRole`); nothing is computed here. */
object Tiers {
    private const val TIE_MARK = "≈"

    /** The current character's role (from its spec in the catalogue) and faction; no character: DPS and Horde. */
    fun defaultChoice(yours: SpecInfo?, faction: String?): TierChoice {
        val role = yours?.role?.takeIf { it in TierChoice.roles } ?: TierChoice.DPS
        return TierChoice(role, faction?.takeIf { it in TierChoice.factions } ?: TierChoice.HORDE)
    }

    fun list(file: TiersFile, choice: TierChoice): TierList {
        val roles = if (choice.faction == TierChoice.ALLIANCE) file.factions.alliance else file.factions.horde
        return when (choice.role) {
            TierChoice.TANK -> roles.tank
            TierChoice.HEALER -> roles.healer
            else -> roles.dps
        }
    }

    fun rows(list: TierList, yourSpec: String?): List<TierRowModel> = list.rows.map { row ->
        val gap = if (row.tie != null) "$TIE_MARK ${row.gapText}" else row.gapText
        TierRowModel(row, gap, tone(row.tier), isYours = row.spec == yourSpec)
    }

    fun callout(list: TierList, yourSpec: String?): TierCallout? {
        val row = list.rows.firstOrNull { it.spec == yourSpec } ?: return null
        return TierCallout(row, list.notes.lastOrNull())
    }

    fun tone(letter: String?): TierTone? = when (letter) {
        "S" -> TierTone.Legendary
        "A" -> TierTone.Epic
        "B" -> TierTone.Rare
        "C" -> TierTone.Uncommon
        "D" -> TierTone.Muted
        else -> null
    }
}

/** The tier list's words from the shared copy (apps/shared/copy/en.json); every figure comes from the data. */
class TiersCopy(private val res: Resources) {
    /** The role's word (`DPS`, `Tank`, `Healer`), the one the share names. */
    fun role(role: String): String = res.getString(TierRole.of(role).word)

    fun faction(faction: String): String =
        res.getString(if (faction == TierChoice.ALLIANCE) R.string.tiers_faction_alliance else R.string.tiers_faction_horde)

    /** A tier row to TalkBack (spec §6): name, rank of count, tier, gap, race, and a tie when there is one. */
    fun tierLabel(model: TierRowModel, count: Int): String {
        val row = model.row
        val tier = row.tier?.let { res.getString(R.string.tiers_a11y_tier, it) }.orEmpty()
        val base = if (row.rank == 1) {
            res.getString(R.string.tiers_a11y_top, row.name, count.toString(), tier, row.race)
        } else {
            val gap = res.getString(R.string.tiers_a11y_gap, String.format(Locale.US, GAP_FORMAT, row.gapPercent))
            res.getString(R.string.tiers_a11y_behind, row.name, row.rank.toString(), count.toString(), tier, gap, row.race)
        }
        return if (row.tie != null) "$base$LIST_SEPARATOR${res.getString(R.string.tiers_a11y_tie)}" else base
    }

    private companion object {
        const val LIST_SEPARATOR = ", "
        const val GAP_FORMAT = "%.1f"
    }
}
