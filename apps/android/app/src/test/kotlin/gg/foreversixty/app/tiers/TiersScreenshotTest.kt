package gg.foreversixty.app.tiers

import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import gg.foreversixty.app.bis.SpecInfo
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.gear.tiers.GearSegments
import gg.foreversixty.app.gear.tiers.GearTiersScreen
import gg.foreversixty.app.home.HomeFixtures
import gg.foreversixty.app.items.LocalItemIconPainter
import gg.foreversixty.app.menu.CharacterBar
import gg.foreversixty.app.menu.LocalOpenMenu
import gg.foreversixty.app.menu.MenuFixtures
import gg.foreversixty.app.model.AccountCharacter
import gg.foreversixty.app.navigation.ForeverTab
import gg.foreversixty.app.navigation.ForeverTabScaffold
import gg.foreversixty.app.search.ui.RootSearchBar
import gg.foreversixty.app.testing.STRICT_SNAPSHOT
import gg.foreversixty.app.tiers.logic.Loadable
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Gear on its Tier lists segment (ruling 11) on a Pixel 9 with the tab bar: your spec called out,
 * each role, signed out, and font scale 2.0. Record: ./gradlew :app:recordRoborazziDebug.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PIXEL_9_TALL)
class TiersScreenshotTest {
    @get:Rule val compose = createComposeRule()

    private fun capture(name: String, me: AccountCharacter?, yours: SpecInfo?, large: Boolean = false) {
        if (large) RuntimeEnvironment.setFontScale(LARGE_SCALE)
        val feature = TiersFeature(FakeStaticFiles(), now = { TiersTestData.now }).apply { segment = GearSegment.Tiers }
        compose.setContent {
            ForeverTheme {
                CompositionLocalProvider(LocalOpenMenu provides {}, LocalItemIconPainter provides HomeFixtures.repoIcons) {
                    ForeverTabScaffold(selected = ForeverTab.Gear, onSelect = {}) {
                        GearTiersScreen(feature, yours, me?.faction, openBis = {}, topBar = { Bar(me, feature) })
                    }
                }
            }
        }
        compose.waitUntil(TIMEOUT) { feature.tiers is Loadable.Loaded }
        compose.onRoot().captureRoboImage("src/test/screenshots/tiers/$name${if (large) "-large" else ""}-and.png", roborazziOptions = STRICT_SNAPSHOT)
    }

    @Composable
    private fun Bar(me: AccountCharacter?, feature: TiersFeature) {
        Column {
            RootSearchBar({}) { CharacterBar(me, TITLE) }
            GearSegments(feature.segment) {}
        }
    }

    @Test fun dps() = capture("gear-tiers-dps", MenuFixtures.gorvash, TiersTestData.spec(FURY))

    @Test fun tank() = capture("gear-tiers-tank", MenuFixtures.gorvash, TiersTestData.spec(TiersTestData.PROTECTION))

    @Test fun signedOut() = capture("gear-tiers-out", null, null)

    @Test @Config(qualifiers = PIXEL_9_XL)
    fun large() = capture("gear-tiers-dps", MenuFixtures.gorvash, TiersTestData.spec(FURY), large = true)

    private companion object {
        const val TITLE = "Gear"
        const val FURY = "warrior-fury"
        const val TIMEOUT = 5_000L
        const val LARGE_SCALE = 2f
    }
}

/** Pixel 9 width, tall enough for the whole list. */
private const val PIXEL_9_TALL = "w412dp-h1600dp-normal-long-notround-any-420dpi-keyshidden-nonav"
private const val PIXEL_9_XL = "w412dp-h2600dp-normal-long-notround-any-420dpi-keyshidden-nonav"
