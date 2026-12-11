package gg.foreversixty.app.search.logic

import gg.foreversixty.app.designsystem.Codes
import android.content.res.Resources
import gg.foreversixty.app.R
import gg.foreversixty.app.account.AccountCopy
import gg.foreversixty.app.items.ItemVocabulary
import gg.foreversixty.app.model.CharacterSearchRow
import gg.foreversixty.app.model.SearchItem
import gg.foreversixty.app.raids.logic.GameClass
import java.util.Locale

/** The words of Search's rows (spec F12.2), all from the copy catalog. iOS: SearchCopy.swift. */
class SearchCopy(private val res: Resources) {
    /** The class's own name (`Shaman`); an unknown slug is capitalised. */
    fun className(slug: String?): String {
        slug ?: return ""
        return GameClass.of(slug)?.let { res.getString(it.label) } ?: slug.replaceFirstChar { it.titlecase(Locale.ROOT) }
    }

    /** `Back · item level 52 · requires level 47`, or without the level when none is required. */
    fun itemMeta(item: SearchItem): String {
        val slot = ItemVocabulary.slotLabel(res, item.slot)
        return if (item.requiredLevel > 0) {
            res.getString(R.string.search_item_meta, slot, item.itemLevel, item.requiredLevel)
        } else {
            res.getString(R.string.search_item_metaNoLevel, slot, item.itemLevel)
        }
    }

    /** `Mage · Level 58 · US Normal`. */
    fun characterMeta(row: CharacterSearchRow): String {
        val region = Codes.region(row.region)
        val ruleset = AccountCopy.rulesetName(row.ruleset)?.let(res::getString) ?: row.ruleset
        val level = row.level
        return if (level != null) {
            res.getString(R.string.search_character_meta, className(row.className), level, region, ruleset)
        } else {
            res.getString(R.string.search_character_metaNoLevel, className(row.className), region, ruleset)
        }
    }

    /** A Recent row's kind word: `Item` or `Character`. */
    fun kind(target: SearchTarget): String = res.getString(
        when (target) {
            is SearchTarget.Item -> R.string.search_recent_item
            is SearchTarget.Character -> R.string.search_recent_character
        },
    )

    /** A row's title: the item or character name. */
    fun title(target: SearchTarget): String = when (target) {
        is SearchTarget.Item -> target.item.name
        is SearchTarget.Character -> target.character.name
    }

    /** A result row's meta line. */
    fun meta(target: SearchTarget): String = when (target) {
        is SearchTarget.Item -> itemMeta(target.item)
        is SearchTarget.Character -> characterMeta(target.character)
    }

    fun groupLabel(group: SearchGroup): String = res.getString(
        when (group) {
            SearchGroup.Items -> R.string.search_group_items
            SearchGroup.Characters -> R.string.search_group_characters
        },
    )

    fun scopeLabel(scope: SearchScope): String = res.getString(
        when (scope) {
            SearchScope.All -> R.string.search_scope_all
            SearchScope.Items -> R.string.search_scope_items
            SearchScope.Characters -> R.string.search_scope_characters
        },
    )
}
