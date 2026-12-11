package gg.foreversixty.app.search

import gg.foreversixty.app.bis.SpecCatalog
import gg.foreversixty.app.model.ApiJson
import gg.foreversixty.app.model.CharacterSearchRow
import gg.foreversixty.app.model.ItemUses
import gg.foreversixty.app.model.ItemUsesShard
import gg.foreversixty.app.model.ItemsFile
import gg.foreversixty.app.model.SearchIndex
import gg.foreversixty.app.model.SearchItem
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.search.logic.PreparedIndex
import gg.foreversixty.app.items.ItemTooltipRequest
import gg.foreversixty.app.items.ItemTooltipSources
import gg.foreversixty.app.model.BisFile
import gg.foreversixty.app.model.ItemSet
import gg.foreversixty.app.network.ApiResult
import gg.foreversixty.app.search.logic.ItemPageSource
import java.io.File
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer

/**
 * F12's test data, the same as iOS's SearchTestData: the contract fixtures, plus a rich index made
 * from the active build's own item files for the boards, and the
 * site generator's item-uses rows for the three item states (`resources/search/item-uses-70707.json`,
 * written by `web/src/lib/search/item-uses.ts` over build 70707).
 */
object SearchTestData {
    const val BUILD = "1.60.1.70707"

    /** Lightningbolltz's Back pick on the Horde 60 raid list. */
    const val SPRITECASTER_CAPE = 11623

    /** Runner-up 2 for Waist on the same list, and Elemental's row says so too. */
    const val SATYRMANE_SASH = 17755

    /** A Horde vendor and reputation set piece no best in slot list places. */
    const val DEFILERS_MAIL_PAULDRONS = 20203
    private val repo = File("../../..")
    val buildDir = File(repo, "data/builds/$BUILD")

    /** The real index, prepared once for the whole run. */
    val realPrepared: PreparedIndex by lazy { prepared(realIndex().items) }

    fun specs(): SpecCatalog = SpecCatalog.decode(File(repo, "web/src/data/specs.json").readText())

    fun fixtureIndex(): SearchIndex = ApiJson.decodeFromString(SearchIndex.serializer(), RaidFixture.text("cdn.search"))

    fun fixtureUses(): ItemUsesShard = ApiJson.decodeFromString(ItemUsesShard.serializer(), RaidFixture.text("cdn.item-uses"))

    /** The generator's rows for the three board items, as one shard answer. */
    fun realUses(): ItemUsesShard {
        val text = requireNotNull(javaClass.classLoader?.getResource("search/item-uses-70707.json")) { "no item-uses resource" }.readText()
        val items = ApiJson.decodeFromString(MapSerializer(String.serializer(), ItemUses.serializer()), text)
        return ItemUsesShard(BUILD, 0, 64, items)
    }

    fun item(id: Int, name: String, quality: Int = 3, level: Int = 52, slot: String = "back", classes: List<String> = listOf("shaman")) =
        SearchItem(id, name, "inv_misc_cape_20", quality, slot, level, 47, classes)

    fun character(name: String, className: String = "mage", region: String = "us", ruleset: String = "normal", level: Int? = 58) =
        CharacterSearchRow("$region-$ruleset-${name.lowercase()}", region, ruleset, name, className, level)

    fun prepared(items: List<SearchItem> = emptyList()) = PreparedIndex(BUILD, 64, items)

    /** Every item of the nine class files, as the site's search.json carries them. */
    fun realIndex(): SearchIndex {
        val classes = listOf("warrior", "paladin", "hunter", "rogue", "priest", "shaman", "mage", "warlock", "druid")
        val byId = linkedMapOf<Int, SearchItem>()
        classes.forEach { slug ->
            val file = ApiJson.decodeFromString(ItemsFile.serializer(), File(buildDir, "items/$slug.json").readText())
            file.items.forEach { item ->
                val prior = byId[item.id]
                byId[item.id] = prior?.copy(classes = prior.classes + slug)
                    ?: SearchItem(item.id, item.name, item.icon, item.quality, item.slot, item.itemLevel, item.requiredLevel, listOf(slug))
            }
        }
        return SearchIndex(BUILD, 64, byId.values.toList())
    }
}

/**
 * The item page's files from the repo's build 70707 (items, sets, BiS lists) and the generator's
 * item-uses rows; [uses] replaces the shard's answer.
 */
class SearchTestSource(
    private val uses: ApiResult<ItemUsesShard>? = null,
    private val tooltipFails: Boolean = false,
) : ItemPageSource {
    override suspend fun index(): PreparedIndex = SearchTestData.realPrepared

    override suspend fun tooltip(request: ItemTooltipRequest): ItemTooltipSources? {
        if (tooltipFails) return null
        val dir = SearchTestData.buildDir
        val items = ApiJson.decodeFromString(ItemsFile.serializer(), File(dir, "items/${request.classSlug}.json").readText()).items
        val sets = ApiJson.decodeFromString(ListSerializer(ItemSet.serializer()), File(dir, "sets.json").readText())
        val bis = request.spec?.let { ApiJson.decodeFromString(BisFile.serializer(), File(dir, "bis/$it.json").readText()) }
        return ItemTooltipSources(items.associateBy { it.id }, sets, bis)
    }


    override suspend fun uses(build: String, shard: Int): ApiResult<ItemUsesShard> =
        uses ?: ApiResult.Success(SearchTestData.realUses(), requestId = "")
}
