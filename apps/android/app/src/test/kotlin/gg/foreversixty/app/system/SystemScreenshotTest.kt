package gg.foreversixty.app.system

import gg.foreversixty.app.designsystem.screenGround
import gg.foreversixty.app.model.CharacterSearchRow
import gg.foreversixty.app.model.WatchingList
import gg.foreversixty.app.raids.RaidFixture
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.NewDataStrip
import gg.foreversixty.app.gear.tiers.TierListActions
import gg.foreversixty.app.gear.tiers.TierListContent
import gg.foreversixty.app.gear.tiers.TierListState
import gg.foreversixty.app.home.HomeFixtures
import gg.foreversixty.app.tiers.TiersTestData
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.Tiers
import gg.foreversixty.app.items.LocalItemIconPainter
import gg.foreversixty.app.navigation.ForeverTab
import gg.foreversixty.app.navigation.ForeverTabScaffold
import gg.foreversixty.app.search.SearchTestData
import gg.foreversixty.app.search.logic.CharacterPhase
import gg.foreversixty.app.search.logic.IndexPhase
import gg.foreversixty.app.search.logic.SearchScope
import gg.foreversixty.app.search.ui.ForCharacter
import gg.foreversixty.app.search.ui.SearchActions
import gg.foreversixty.app.search.ui.SearchScreen
import gg.foreversixty.app.search.ui.SearchScreenState
import gg.foreversixty.app.system.offline.IconCacheSize
import gg.foreversixty.app.system.offline.OfflineData
import gg.foreversixty.app.system.offline.OfflineDataActions
import gg.foreversixty.app.system.offline.OfflineDataScreen
import gg.foreversixty.app.system.offline.OfflineDataState
import gg.foreversixty.app.system.offline.OfflineReport
import gg.foreversixty.app.network.SavedStaticFile
import java.time.Instant
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import gg.foreversixty.app.testing.STRICT_SNAPSHOT

/**
 * Lane F15's in-app surfaces on a Pixel 9 (412 x 915 dp) at the default size and font scale 2.0:
 * Offline data (F15.4), the new data strip (F15.5) and Search with Watching and Rankings. Record: ./gradlew :app:recordRoborazziDebug.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PIXEL_9)
class SystemScreenshotTest {
    @get:Rule
    val compose = createComposeRule()

    /** Thursday 5 Nov 2026, 9:41 pm in Chicago (the spec's one story). */
    private val now: Instant = Instant.parse("2026-11-06T03:41:00Z")
    private val saved: Long = now.minusSeconds(SAVED_AGO).toEpochMilli()
    private val build = "1.60.1.70658"

    private fun capture(name: String, large: Boolean, tab: ForeverTab? = ForeverTab.Home, screen: @Composable () -> Unit) {
        if (large) RuntimeEnvironment.setFontScale(LARGE_SCALE)
        compose.setContent {
            ForeverTheme {
                CompositionLocalProvider(LocalItemIconPainter provides HomeFixtures.repoIcons) {
                    if (tab == null) {
                        Box(Modifier.fillMaxSize().screenGround()) { screen() }
                    } else {
                        ForeverTabScaffold(selected = tab, onSelect = {}) {
                            Box(Modifier.fillMaxSize().screenGround()) { screen() }
                        }
                    }
                }
            }
        }
        val file = "$name${if (large) "-large" else ""}-and"
        val path = "src/test/screenshots/system/$file.png"
        compose.onRoot().captureRoboImage(path, roborazziOptions = STRICT_SNAPSHOT)
    }

    // F15.4 Offline data

    private val report: OfflineReport = OfflineData.report(
        listOf(
            SavedStaticFile("/data/$build/bis/shaman-elemental.json", 2_100_000, saved),
            SavedStaticFile("/data/$build/bis/warrior-fury.json", FURY_BYTES, saved),
            SavedStaticFile("/data/$build/items/shaman.json", 1_000_000, saved),
            SavedStaticFile("/data/$build/tiers.json", TIERS_BYTES, saved),
            SavedStaticFile("/data/changelog.json", CHANGELOG_BYTES, saved),
            SavedStaticFile("/data/$build/search.json", 400_000, saved),
        ),
        IconCacheSize(41_000_000, Instant.ofEpochMilli(saved)),
    )

    private fun offlineData(name: String, large: Boolean, report: OfflineReport, confirming: Boolean = false, online: Boolean = true) =
        capture(name, large) {
            OfflineDataScreen(
                OfflineDataState(report, wifiOnly = true, online = online, updating = false, note = null, checkedAt = now, confirmingRemove = confirming),
                now,
                OfflineDataActions(),
            )
        }

    @Test fun offlineData() = offlineData("f15-offline-data", false, report)

    @Test @Config(qualifiers = PIXEL_9_XL)
    fun offlineDataLarge() = offlineData("f15-offline-data", true, report)

    @Test fun offlineDataEmpty() = offlineData("f15-offline-data-empty", false, OfflineReport(emptyList()))

    @Test fun offlineDataEmptyLarge() = offlineData("f15-offline-data-empty", true, OfflineReport(emptyList()))

    @Test fun offlineDataRemove() = offlineData("f15-offline-data-remove", false, report, confirming = true)

    @Test fun offlineDataRemoveLarge() = offlineData("f15-offline-data-remove", true, report, confirming = true)

    @Test fun offlineDataNoConnection() = offlineData("f15-offline-data-offline", false, report, online = false)

    // F15.5 the new data strip, on Gear's tier lists

    private fun newData(large: Boolean) = capture("f15-strip-newdata", large, ForeverTab.Gear) {
        val fury = TiersTestData.spec(FURY)
        Column {
            NewDataStrip("New game data is ready.", "Update", {})
            Box(Modifier.padding(horizontal = 16.dp)) {
                TierListContent(
                    TierListState(Loadable.Loaded(TiersTestData.tiers(), null), Tiers.defaultChoice(fury, HORDE), fury.spec),
                    TiersTestData.now,
                    TierListActions(),
                )
            }
        }
    }

    @Test fun stripNewData() = newData(false)

    @Test fun stripNewDataLarge() = newData(true)

    // Search: Watching and the Rankings link (follow-up of F11 and F12)

    private fun search(large: Boolean) = capture("f15-search-watching", large, tab = null) {
        val data = SearchTestData
        SearchScreen(
            SearchScreenState(
                query = "",
                scope = SearchScope.All,
                indexPhase = IndexPhase.Ready(data.realPrepared),
                sections = emptyList(),
                characterPhase = CharacterPhase.Idle,
                recents = emptyList(),
                forCharacter = ForCharacter("Lightningbolltz"),
                build = SearchTestData.BUILD,
                watching = RaidFixture.load(WatchingList.serializer(), "watching.list").rows.map {
                    CharacterSearchRow(it.key, it.region, it.ruleset, it.name, it.className, it.level)
                },
                rankingsInApp = true,
            ),
            SearchActions(),
            focusField = false,
        )
    }

    @Test fun searchWatching() = search(false)

    @Test fun searchWatchingLarge() = search(true)
}

private const val LARGE_SCALE = 2f
private const val SAVED_AGO = 3_600L
private const val FURY_BYTES = 1_160_000L
private const val TIERS_BYTES = 260_000L
private const val CHANGELOG_BYTES = 40_000L
private const val FURY = "warrior-fury"
private const val HORDE = "horde"


/** Pixel 9: 412 x 915 dp at 420 dpi. */
private const val PIXEL_9 = "w412dp-h915dp-normal-long-notround-any-420dpi-keyshidden-nonav"
private const val PIXEL_9_XL = "w412dp-h2000dp-normal-long-notround-any-420dpi-keyshidden-nonav"
