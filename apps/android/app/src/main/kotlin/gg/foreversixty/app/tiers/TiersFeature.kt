package gg.foreversixty.app.tiers

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import gg.foreversixty.app.model.ActiveBuild
import gg.foreversixty.app.model.TiersFile
import gg.foreversixty.app.network.ApiResult
import gg.foreversixty.app.network.CachedFile
import gg.foreversixty.app.network.StaticDataStore
import gg.foreversixty.app.network.StaticEndpoints
import gg.foreversixty.app.tiers.logic.LiveStaticFiles
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.StaticFiles
import java.time.Instant

/** Gear's two faces (ruling 11): the character's list, or the tier lists. */
enum class GearSegment { Bis, Tiers }

/**
 * The tier lists (spec F9.4), now a segment of Gear: the active build's tiers.json, saved for
 * offline use. [segment] is which face Gear shows; a `/tiers` link or the menu's Tiers row sets it.
 */
class TiersFeature(val files: StaticFiles, val now: () -> Instant = Instant::now) {
    var segment: GearSegment by mutableStateOf(GearSegment.Bis)

    var tiers: Loadable<TiersFile> by mutableStateOf(Loadable.Loading)
        private set

    /** The build the drawn tiers belong to; null until the active build is known. */
    var build: String? by mutableStateOf(null)
        private set

    /** The saved copy at once, then the active build's file from the network. */
    suspend fun load() {
        val saved = files.cached(StaticEndpoints.getActiveBuild())?.value?.build
        if (build == null && saved != null) {
            build = saved
            Loadable.saved(files.cached(StaticEndpoints.getTiers(saved)))?.let { if (tiers == Loadable.Loading) tiers = it }
        }
        files.load(StaticEndpoints.getActiveBuild()).freshBuild()?.let { build = it }
        val current = build
        if (current == null) {
            if (tiers == Loadable.Loading) tiers = Loadable.NotCached
            return
        }
        tiers = Loadable.of(files.load(StaticEndpoints.getTiers(current)), tiers)
    }

    /** The active build from the network; null offline or on failure (a saved copy is not news). */
    private fun ApiResult<CachedFile<ActiveBuild>>.freshBuild(): String? =
        (this as? ApiResult.Success)?.data?.takeUnless { it.isFromCache }?.value?.build

    companion object {
        fun create(statics: StaticDataStore): TiersFeature = TiersFeature(LiveStaticFiles(statics))
    }
}
