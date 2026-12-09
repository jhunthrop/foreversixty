package gg.foreversixty.app.widgets

import gg.foreversixty.app.model.ApiJson
import gg.foreversixty.app.model.Widget
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.widgets.logic.WidgetSnapshot
import java.io.File
import java.time.Instant
import kotlinx.serialization.json.JsonElement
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

    /**
     * The board's raid (guild.raid.json): Onyxia's Lair on Sat 19 Dec at 7:00 pm CST, 23 of 40
     * signed up, 22 in and 1 late, 3 tanks and 6 healers; the captures share it with Home and Guild.
     */
    val boardRaid = JsonObject(
        mapOf(
            "guild_name" to kotlinx.serialization.json.JsonPrimitive("OLYMPUS XXVII"),
            "starts_at" to kotlinx.serialization.json.JsonPrimitive("2026-12-20T01:00:00Z"),
            "pull_at" to kotlinx.serialization.json.JsonPrimitive("2026-12-20T01:00:00Z"),
            "ends_at" to kotlinx.serialization.json.JsonPrimitive("2026-12-20T04:00:00Z"),
            "signed_up" to kotlinx.serialization.json.JsonPrimitive(23),
            "in" to kotlinx.serialization.json.JsonPrimitive(22),
            "late" to kotlinx.serialization.json.JsonPrimitive(1),
            "tanks" to kotlinx.serialization.json.JsonPrimitive(3),
            "healers" to kotlinx.serialization.json.JsonPrimitive(6),
        ),
    )

    /** Two days 2 h before the board raid's pull: Thursday 17 December, 4:58 pm in Chicago. */
    val boardRaidNow: Instant = Instant.parse("2026-12-17T22:58:00Z")

    /** A snapshot of the board raid with [patch] over it, fetched a minute before [boardRaidNow]. */
    fun boardSnapshot(patch: JsonObject? = null) =
        snapshot(fetchedAt = "2026-12-17T22:57:00Z", patch = JsonObject(boardRaid + (patch ?: JsonObject(emptyMap()))))

    /** The board's moment: Tuesday 8 December, 5:39 pm in Chicago, 2 days 2 h before the pull. */
    val boardNow: Instant = Instant.parse("2026-12-08T23:39:00Z")
}
