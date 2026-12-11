package gg.foreversixty.app.activity.changes

import android.content.res.Resources
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import gg.foreversixty.app.R
import gg.foreversixty.app.model.Changelog
import gg.foreversixty.app.model.ChangelogEntry
import gg.foreversixty.app.model.KeyDate
import gg.foreversixty.app.network.StaticDataStore
import gg.foreversixty.app.network.StaticEndpoints
import gg.foreversixty.app.tiers.logic.LiveStaticFiles
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.StaticDates
import gg.foreversixty.app.tiers.logic.StaticFiles
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/** A key date still ahead or in progress, with its gold `running` line while it runs. */
data class KeyDateRow(val date: KeyDate, val running: String?) {
    /** The muted note, shown only while the date is not running: the running line replaces it, never both. */
    val note: String? get() = if (running != null) null else date.note
}

/** F9.5's Key dates (the dates contract, app-v1.md): past dates omitted, sorted by `iso`. */
object KeyDates {
    fun upcoming(dates: List<KeyDate>, today: LocalDate): List<KeyDateRow> = dates
        .mapNotNull { date ->
            val start = StaticDates.parse(date.iso) ?: return@mapNotNull null
            val end = date.endIso?.let(StaticDates::parse) ?: start
            if (end.isBefore(today)) return@mapNotNull null
            val runs = !start.isAfter(today)
            KeyDateRow(date, date.running?.takeIf { runs })
        }
        .sortedBy { it.date.iso }
}

enum class ChangeTag { Site, Game }

/** F9.5's changelog rows: the file's order (newest first), tagged Site or Game. */
object Changes {
    private const val SITE_KIND = "site"

    fun tag(entry: ChangelogEntry): ChangeTag = if (entry.kind == SITE_KIND) ChangeTag.Site else ChangeTag.Game

    fun tagWord(res: Resources, tag: ChangeTag): String = res.getString(
        when (tag) {
            ChangeTag.Site -> R.string.changes_tag_site
            ChangeTag.Game -> R.string.changes_tag_game
        },
    )
}

/**
 * What changed (spec F9.5), now a section of Activity (ruling 11): the key dates and the changelog,
 * each its own region, saved for offline use. [open] is the entry the reader shows over the tab.
 */
class ChangesFeature(
    private val files: StaticFiles,
    val now: () -> Instant = Instant::now,
    val zone: ZoneId = ZoneId.systemDefault(),
) {
    var dates: Loadable<List<KeyDate>> by mutableStateOf(Loadable.Loading)
        private set

    var changelog: Loadable<Changelog> by mutableStateOf(Loadable.Loading)
        private set

    /** The changelog entry open over Activity; null shows the tab. */
    var open: String? by mutableStateOf(null)

    val today: LocalDate get() = now().atZone(zone).toLocalDate()

    suspend fun load() {
        if (dates == Loadable.Loading) Loadable.saved(files.cached(StaticEndpoints.getKeyDates()))?.let { dates = it }
        if (changelog == Loadable.Loading) Loadable.saved(files.cached(StaticEndpoints.getChangelog()))?.let { changelog = it }
        dates = Loadable.of(files.load(StaticEndpoints.getKeyDates()), dates)
        changelog = Loadable.of(files.load(StaticEndpoints.getChangelog()), changelog)
    }

    companion object {
        fun create(statics: StaticDataStore): ChangesFeature = ChangesFeature(LiveStaticFiles(statics))
    }
}
