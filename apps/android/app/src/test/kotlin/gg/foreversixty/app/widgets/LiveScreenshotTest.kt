package gg.foreversixty.app.widgets

import android.app.Notification
import android.content.Context
import android.widget.RemoteViews
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.raids.resources
import gg.foreversixty.app.widgets.live.LiveNotifier
import gg.foreversixty.app.widgets.logic.RaidLiveContent
import gg.foreversixty.app.widgets.logic.SimLive
import gg.foreversixty.app.widgets.logic.SimLiveContent
import gg.foreversixty.app.widgets.logic.WidgetFigures
import gg.foreversixty.app.widgets.tile.TileFigures
import java.time.Instant
import java.time.ZoneId
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import gg.foreversixty.app.testing.BoardDay
import gg.foreversixty.app.testing.STRICT_SNAPSHOT

/**
 * The ongoing notifications as the system's own expanded template draws them (spec §5.6, board
 * F14.3), and You › Live surfaces. Record with recordRoborazziDebug; the PNGs are review captures.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PIXEL_9)
class LiveScreenshotTest {
    @get:Rule
    val compose = createComposeRule()

    private val context: Context get() = ApplicationProvider.getApplicationContext()
    private var notification by mutableStateOf<RemoteViews?>(null)

    // The expanded template is the system's own picture of the notification; nothing else draws it.
    @Suppress("DEPRECATION")
    private fun notification(name: String, built: Notification, collapsed: Boolean = false) {
        val recovered = Notification.Builder.recoverBuilder(context, built)
        // A card with nothing to expand (the cancelled raid) is its collapsed view.
        val views = requireNotNull(if (collapsed) recovered.createContentView() else recovered.createBigContentView() ?: recovered.createContentView())
        if (notification == null) {
            compose.setContent {
                notification?.let { remote ->
                    Box(Modifier.wrapContentSize(Alignment.TopStart).testTag(TAG).background(SHADE).padding(12.dp)) {
                        androidx.compose.runtime.key(remote) {
                            AndroidView(factory = { remote.apply(it, null) }, modifier = Modifier.width(388.dp).background(CARD))
                        }
                    }
                }
            }
        }
        notification = views
        compose.waitForIdle()
        compose.onNodeWithTag(TAG).captureRoboImage("src/test/screenshots/widgets/$name.png", roborazziOptions = STRICT_SNAPSHOT)
    }

    /** The raid card at [at]: the countdown counts from the capture's own now. */
    private fun raid(name: String, at: Instant, patch: kotlinx.serialization.json.JsonObject = MOCK_RAID, collapsed: Boolean = false) {
        val figures = WidgetFigures(resources(), ZoneId.of("America/Chicago")).raid(WidgetTestData.snapshot(patch = patch), at)
        val content = requireNotNull(RaidLiveContent.of(figures, resources()))
        notification(name, LiveNotifier.raidNotification(context, content, zoneIcon(content.zoneIcon), now = at), collapsed)
    }

    /** The zone's icon from the repo's build folder, as the phone's icon cache would hand it over. */
    private fun zoneIcon(icon: String?): android.graphics.Bitmap? = icon?.let {
        val file = java.io.File(gg.foreversixty.app.home.HomeFixtures.repoRoot, "data/builds/${gg.foreversixty.app.activity.ActivityFixtures.BUILD}/icons/$it.webp")
        if (file.exists()) android.graphics.BitmapFactory.decodeFile(file.path) else null
    }

    @Test
    fun raidCountdown() = raid("and-live-raid", LIVE_MOMENT)

    @Test
    fun raidCountdownCollapsed() = raid("and-live-raid-collapsed", LIVE_MOMENT, collapsed = true)

    @Test
    fun raidCountdownFiveMinutes() = raid("and-live-raid-5-min", Instant.parse("2026-12-20T00:55:00Z"))

    @Test
    fun raidCancelled() = raid("and-live-raid-cancelled", LIVE_MOMENT, kotlinx.serialization.json.JsonObject(MOCK_RAID + WidgetTestData.cancelled))

    /**
     * Board android-7's lock notification on the board day (BoardDay): the raid posted push with its
     * answers, `24 of 40 signed. Sat 19 Dec, 7 pm CST.` The live card only starts an hour before invites.
     */
    @Test
    fun raidPosted() {
        val message = requireNotNull(gg.foreversixty.app.push.DebugPush.parse(gg.foreversixty.app.raids.RaidFixture.push("push.raid-posted.fcm")))
        // Robolectric's template counts its relative stamp from 1970 ("in 57y"); the capture drops the stamp.
        val built = gg.foreversixty.app.push.PushNotifier.build(context, message).apply { extras.putBoolean(Notification.EXTRA_SHOW_WHEN, false) }
        notification("and-push-raid-posted", built)
    }

    @Test
    fun simFailed() {
        val failed = SimLive("k3v9q2m8x1ab", "Elemental · Top Gear", SimLive.State.Failed, 12, 64, null, null)
        notification("and-live-sim-failed", LiveNotifier.simNotification(context, failed, SimLiveContent.of(failed, resources())))
    }

    @Test
    fun tileActive() = settings("and-tile-active", large = false) {
        val figures = WidgetFigures(resources(), ZoneId.of("America/Chicago")).raid(WidgetTestData.snapshot(), WidgetTestData.boardNow)
        TileRender(TileFigures.of(figures, resources()))
    }

    @Test
    fun tileNoRaid() = settings("and-tile-no-raid", large = false) {
        val base = WidgetTestData.snapshot()
        val figures = WidgetFigures(resources(), ZoneId.of("America/Chicago")).raid(base.copy(widget = base.widget.copy(nextRaid = null)), WidgetTestData.boardNow)
        TileRender(TileFigures.of(figures, resources()))
    }

    @Test
    fun simProgress() {
        val running = SimLive("k3v9q2m8x1ab", "Elemental · Top Gear", SimLive.State.Running, 40, 64, 120, null)
        notification("and-live-sim-running", LiveNotifier.simNotification(context, running, SimLiveContent.of(running, resources())))
    }

    @Test
    fun simFinished() {
        val done = SimLive("k3v9q2m8x1ab", "Elemental · Top Gear", SimLive.State.Finished, 64, 64, null, 412.0)
        notification("and-live-sim-finished", LiveNotifier.simNotification(context, done, SimLiveContent.of(done, resources())))
    }

    private fun settings(name: String, large: Boolean, content: @Composable () -> Unit) {
        if (large) RuntimeEnvironment.setFontScale(2f)
        compose.setContent {
            ForeverTheme {
                Box(Modifier.testTag(TAG).fillMaxWidth().background(FsColor.ledgerSurfaceCanvas).padding(16.dp)) { content() }
            }
        }
        compose.onNodeWithTag(TAG).captureRoboImage("src/test/screenshots/widgets/$name.png", roborazziOptions = STRICT_SNAPSHOT)
    }

    @Test
    fun liveSurfacesSettings() = settings("and-live-settings", large = false) {
        LiveSurfacesSection(raidOn = true, simOn = true, onRaid = {}, onSim = {})
    }

    @Test
    fun liveSurfacesSettingsLarge() = settings("and-live-settings-fs2", large = true) {
        LiveSurfacesSection(raidOn = true, simOn = true, onRaid = {}, onSim = {})
    }
}

/**
 * The quick-settings tile's state as Android 13's shade draws a tile (the board's F14.3 pill): the
 * system UI cannot be rendered on the JVM, so this pictures what [TileFigures] hands the tile, the
 * glyph, the label and the subtitle, active in the accent, inactive in the tile grey.
 */
@Composable
private fun TileRender(tile: TileFigures) {
    androidx.compose.foundation.layout.Row(
        Modifier.width(196.dp).tileGround(tile.active).padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        androidx.compose.material3.Icon(
            androidx.compose.ui.res.painterResource(gg.foreversixty.app.R.drawable.ic_tile_raid), contentDescription = null,
            tint = if (tile.active) FsColor.ledgerSurfaceCanvas else FsColor.ledgerInk1,
        )
        androidx.compose.foundation.layout.Spacer(Modifier.width(12.dp))
        androidx.compose.foundation.layout.Column {
            androidx.compose.material3.Text(tile.label, color = if (tile.active) FsColor.ledgerSurfaceCanvas else FsColor.ledgerInk1)
            androidx.compose.material3.Text(tile.subtitle, color = if (tile.active) FsColor.ledgerSurfaceCanvas else FsColor.ledgerInk2)
        }
    }
}

private fun Modifier.tileGround(active: Boolean) =
    background(if (active) FsColor.ledgerMetalGilt else Color(0xFF283041), androidx.compose.foundation.shape.RoundedCornerShape(40.dp))

private const val TAG = "live"

/** 38 min before the board raid's invites: inside the live card's hour. */
private val LIVE_MOMENT: Instant = Instant.parse("2026-12-20T00:21:48Z")

/** The board raid the other captures share, its guild in the notification's title case. */
private val MOCK_RAID = kotlinx.serialization.json.JsonObject(
    WidgetTestData.boardRaid + ("guild_name" to kotlinx.serialization.json.JsonPrimitive(BoardDay.GUILD)),
)
private val SHADE = Color(0xFFDADDE3)
/** The system template draws dark text: a light shade, as on a light-theme phone. */
private val CARD = Color(0xFFF3F4F7)
private const val PIXEL_9 = "w412dp-h915dp-normal-long-notround-any-420dpi-keyshidden-nonav"
