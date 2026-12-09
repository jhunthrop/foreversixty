package gg.foreversixty.app.widgets

import gg.foreversixty.app.model.ApiJson
import gg.foreversixty.app.model.Widget
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.widgets.logic.WidgetSnapshot
import java.io.File
import java.time.Instant
import gg.foreversixty.app.testing.BoardDay
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject

/** The shared golden vectors (apps/shared/widgets/figures.json) and snapshots built from the fixtures. */
object WidgetTestData {
    /** From apps/android/app (the unit tests' working directory) to the shared vectors. */
    private val vectors: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .map { File(it, "apps/shared/widgets/figures.json") }
        .firstOrNull { it.exists() }
        ?: error("apps/shared/widgets/figures.json not found above ${File("").absolutePath}")

    val figures: JsonObject by lazy { ApiJson.parseToJsonElement(vectors.readText()).jsonObject }

    /** The fixture's data, with [patch] merged over data.next_raid. */
    fun widget(fixture: String, patch: JsonObject? = null): Widget {
        val data = RaidFixture.text(fixture).let { ApiJson.parseToJsonElement(it).jsonObject.getValue("data").jsonObject }
        val merged = if (patch == null) data else {
            val raid = data.getValue("next_raid").jsonObject
            JsonObject(data + ("next_raid" to JsonObject(raid + patch)))
        }
        return ApiJson.decodeFromJsonElement(Widget.serializer(), merged as JsonElement)
    }

    fun snapshot(fixture: String = "widget.get", fetchedAt: String = "2026-12-08T23:30:00Z", patch: JsonObject? = null) =
        WidgetSnapshot(widget(fixture, patch), fetchedAt)

    /** A next_raid patch with that many signed up (the Live Activity's 38 of 40). */
    fun signedUp(n: Int) = JsonObject(mapOf("signed_up" to kotlinx.serialization.json.JsonPrimitive(n)))

    /** A next_raid patch for a cancelled raid. */
    val cancelled = JsonObject(mapOf("status" to kotlinx.serialization.json.JsonPrimitive("cancelled"), "can_sign_up" to kotlinx.serialization.json.JsonPrimitive(false)))

    private fun json(value: Any): JsonElement = when (value) {
        is JsonElement -> value
        is Number -> JsonPrimitive(value)
        is String -> JsonPrimitive(value)
        is Map<*, *> -> JsonObject(value.entries.associate { (k, v) -> k.toString() to json(requireNotNull(v)) })
        is List<*> -> JsonArray(value.map { json(requireNotNull(it)) })
        else -> error("no JSON for $value")
    }

    /**
     * The board day's raid (BoardDay, guild.raid.json): Onyxia's Lair on Sat 19 Dec at 7:00 pm CST, 24 of
     * 40 signed (23 Going and 1 Late), 3 tanks and 6 healers, Gorvash Going as Fury.
     */
    val boardRaid = JsonObject(
        mapOf(
            "guild_name" to JsonPrimitive(BoardDay.GUILD_WIRE),
            "starts_at" to JsonPrimitive(BoardDay.PULL.toString()),
            "pull_at" to JsonPrimitive(BoardDay.PULL.toString()),
            "invite_at" to JsonPrimitive(BoardDay.INVITES.toString()),
            "ends_at" to JsonPrimitive("2026-12-20T04:00:00Z"),
            "signed_up" to JsonPrimitive(BoardDay.SIGNED),
            "in" to JsonPrimitive(BoardDay.GOING),
            "late" to JsonPrimitive(BoardDay.LATE),
            "tanks" to JsonPrimitive(BoardDay.TANKS),
            "healers" to JsonPrimitive(BoardDay.HEALERS),
            "my" to json(mapOf("state" to "in", "spec" to BoardDay.SPEC, "role" to "dps")),
        ),
    )

    /** Gorvash, the board day's character, with his top three upgrades (Gear's figures). */
    private val boardCharacter = json(mapOf("key" to BOARD_KEY, "name" to BoardDay.CHARACTER, "class" to "warrior", "spec_name" to BoardDay.SPEC))

    private fun upgrade(slot: String, label: String, id: Int, name: String, icon: String, itemLevel: Int, source: String, gain: Double) =
        mapOf(
            "slot" to slot,
            "slot_label" to label,
            "pick" to mapOf("id" to id, "name" to name, "quality" to 4, "icon" to icon, "item_level" to itemLevel, "source_line" to source),
            "gain" to gain,
        )

    private val boardUpgrades = json(
        mapOf(
            "state" to "ok",
            "count" to 11,
            "total_gain" to 44.3,
            "unit" to "dps",
            "rows" to listOf(
                upgrade("head", "Head", 12640, "Lionheart Helm", "inv_helmet_36", 61, "Blacksmithing", 14.5),
                upgrade("finger1", "Finger", 19325, "Don Julio's Band", "inv_jewelry_ring_35", 60, "Frostwolf Clan", 6.8),
                upgrade("main_hand", "Main hand", 279259, "Ironwood Blade", "inv_sword_07", 65, "Blacksmithing", 5.9),
            ),
        ),
    )

    /** The board day's moment: Saturday 19 December, 2:48 pm in Chicago, 4 h 12 min before the pull. */
    val boardRaidNow: Instant = BoardDay.NOW

    /** The board day's widget, [patch] over its raid, fetched a minute before [boardRaidNow]. */
    fun boardSnapshot(patch: JsonObject? = null): WidgetSnapshot {
        val data = RaidFixture.text("widget.get").let { ApiJson.parseToJsonElement(it).jsonObject.getValue("data").jsonObject }
        val raid = JsonObject(data.getValue("next_raid").jsonObject + boardRaid + (patch ?: JsonObject(emptyMap())))
        val merged = JsonObject(data + mapOf("next_raid" to raid, "character" to boardCharacter, "upgrades" to boardUpgrades))
        return WidgetSnapshot(ApiJson.decodeFromJsonElement(Widget.serializer(), merged), BOARD_FETCHED)
    }

    /** The board day's character key (guild.raid.json's viewer). */
    const val BOARD_KEY = "us/pvp/gorvash"
    private val BOARD_FETCHED = BoardDay.NOW.minusSeconds(60).toString()

    /** The board's moment: Tuesday 8 December, 5:39 pm in Chicago, 2 days 2 h before the pull. */
    val boardNow: Instant = Instant.parse("2026-12-08T23:39:00Z")
}
