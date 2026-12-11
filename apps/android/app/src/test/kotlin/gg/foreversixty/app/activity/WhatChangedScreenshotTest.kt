package gg.foreversixty.app.activity

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import gg.foreversixty.app.activity.changes.ChangeReader
import gg.foreversixty.app.activity.changes.WhatChangedActions
import gg.foreversixty.app.activity.changes.WhatChangedContent
import gg.foreversixty.app.activity.changes.WhatChangedState
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.home.HomeFixtures
import gg.foreversixty.app.items.LocalItemIconPainter
import gg.foreversixty.app.menu.CharacterBar
import gg.foreversixty.app.menu.LocalOpenMenu
import gg.foreversixty.app.menu.MenuFixtures
import gg.foreversixty.app.navigation.ForeverTab
import gg.foreversixty.app.navigation.ForeverTabScaffold
import gg.foreversixty.app.testing.STRICT_SNAPSHOT
import gg.foreversixty.app.tiers.TiersTestData
import gg.foreversixty.app.tiers.logic.Loadable
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Activity with What changed under the inbox (ruling 11): signed in, signed out, a failed changelog
 * and one entry open. Record: ./gradlew :app:recordRoborazziDebug.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PIXEL_9_TALL)
class WhatChangedScreenshotTest {
    @get:Rule val compose = createComposeRule()

    private val today = TiersTestData.now.atZone(TiersTestData.zone).toLocalDate()

    private fun capture(name: String, screen: @Composable () -> Unit) {
        compose.setContent {
            ForeverTheme {
                CompositionLocalProvider(LocalOpenMenu provides {}, LocalItemIconPainter provides HomeFixtures.repoIcons) {
                    ForeverTabScaffold(selected = ForeverTab.Activity, onSelect = {}) { screen() }
                }
            }
        }
        compose.onRoot().captureRoboImage("src/test/screenshots/activity/$name-and.png", roborazziOptions = STRICT_SNAPSHOT)
    }

    @Composable
    private fun Changes(changelog: Loadable<gg.foreversixty.app.model.Changelog> = Loadable.Loaded(TiersTestData.changelog(), null)) {
        WhatChangedContent(WhatChangedState(Loadable.Loaded(TiersTestData.dates(), null), changelog, today), TiersTestData.now, WhatChangedActions())
    }

    @Test fun signedIn() = capture("activity-what-changed") {
        ActivityScreen(
            ActivityState.Loaded(ActivityFixtures.rows.take(INBOX_ROWS), null), ActivityFilter.All, ActivityFixtures.BUILD,
            ActivityFixtures.NOW, ActivityFixtures.ZONE, ActivityActions(), whatChanged = { Changes() },
        ) { CharacterBar(MenuFixtures.gorvash, TITLE) }
    }

    @Test fun signedOut() = capture("activity-what-changed-out") {
        ActivitySignedOut({ CharacterBar(null, TITLE) }, whatChanged = { Changes() }) {}
    }

    @Test fun changelogFailed() = capture("activity-what-changed-error") {
        ActivitySignedOut({ CharacterBar(null, TITLE) }, whatChanged = { Changes(Loadable.Failed) }) {}
    }

    @Test fun entry() = capture("activity-change-entry") {
        ChangeReader(TiersTestData.changelog().entries.first()) {}
    }

    private companion object {
        const val TITLE = "Activity"
        const val INBOX_ROWS = 3
    }
}

/** Pixel 9 width, tall enough for the inbox and What changed. */
private const val PIXEL_9_TALL = "w412dp-h1800dp-normal-long-notround-any-420dpi-keyshidden-nonav"
