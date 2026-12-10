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
import kotlinx.serialization.json.jsonArray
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
            "guild_name" to JsonPrimitive(BoardDay.GUILD),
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

    /** The board day's home answer (character.home.gorvash.json): the widget's character and upgrades read it. */
    private val boardHome: JsonObject by lazy {
        RaidFixture.text("character.home.gorvash").let { ApiJson.parseToJsonElement(it).jsonObject.getValue("data").jsonObject }
    }

    /** Gorvash as me.json and the raid's viewer name him. */
    private val boardCharacter: JsonObject by lazy {
        JsonObject(
            mapOf(
                "key" to boardHome.getValue("character"),
                "name" to JsonPrimitive(BoardDay.CHARACTER),
                "class" to JsonPrimitive(BoardDay.CLASS),
                "spec_name" to JsonPrimitive(BoardDay.SPEC),
            ),
        )
    }

    /** The home answer's count, total and first rows, as many as the widget shows. */
    private val boardUpgrades: JsonObject by lazy {
        val rows = boardHome.getValue("upgrades").jsonArray.take(WIDGET_UPGRADE_ROWS).map { row ->
            JsonObject(row.jsonObject.filterKeys { it in UPGRADE_KEYS })
        }
        JsonObject(
            mapOf(
                "state" to boardHome.getValue("state"),
                "count" to boardHome.getValue("upgrade_count"),
                "total_gain" to boardHome.getValue("total_gain"),
                "unit" to boardHome.getValue("unit"),
                "rows" to JsonArray(rows),
            ),
        )
    }

    /** The widget's upgrade rows (widget.get.json carries three) and the keys a row carries. */
    private const val WIDGET_UPGRADE_ROWS = 3
    private val UPGRADE_KEYS = setOf("slot", "slot_label", "pick", "gain")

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
