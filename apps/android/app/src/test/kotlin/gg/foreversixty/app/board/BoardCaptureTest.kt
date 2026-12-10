package gg.foreversixty.app.board

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import gg.foreversixty.app.R
import gg.foreversixty.app.activity.ActivityActions
import gg.foreversixty.app.activity.ActivityFeature
import gg.foreversixty.app.activity.ActivityFilter
import gg.foreversixty.app.activity.ActivityScreen
import gg.foreversixty.app.activity.LiveActivityService
import gg.foreversixty.app.bis.BisLabels
import gg.foreversixty.app.bis.BisListBuilder
import gg.foreversixty.app.bis.BisSelection
import gg.foreversixty.app.bis.BisTestData
import gg.foreversixty.app.bis.band
import gg.foreversixty.app.common.crestOf
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.designsystem.screenGround
import gg.foreversixty.app.gear.WhereToGo
import gg.foreversixty.app.gear.flows.GearActions
import gg.foreversixty.app.gear.flows.GearComposer
import gg.foreversixty.app.gear.flows.GearFlowScreen
import gg.foreversixty.app.home.HomeCharacter
import gg.foreversixty.app.home.HomeFixtures
import gg.foreversixty.app.home.flows.HomeActions
import gg.foreversixty.app.home.flows.HomeComposer
import gg.foreversixty.app.home.flows.HomeFlowScreen
import gg.foreversixty.app.home.flows.HomeInputs
import gg.foreversixty.app.home.flows.HomeView
import gg.foreversixty.app.home.flows.RaidCardWords
import gg.foreversixty.app.items.LocalItemIconPainter
import gg.foreversixty.app.menu.CharacterBar
import gg.foreversixty.app.menu.LocalOpenMenu
import gg.foreversixty.app.menu.MenuActions
import gg.foreversixty.app.menu.MenuFixtures
import gg.foreversixty.app.menu.MenuModel
import gg.foreversixty.app.menu.ProfileMenu
import gg.foreversixty.app.model.CharacterHome
import gg.foreversixty.app.model.LootFile
import gg.foreversixty.app.model.RaidBadge
import gg.foreversixty.app.navigation.ForeverTab
import gg.foreversixty.app.navigation.ForeverTabScaffold
import gg.foreversixty.app.navigation.TabBadges
import gg.foreversixty.app.network.ApiEndpoints
import gg.foreversixty.app.raids.ui.LocalRaidIconBuild
import gg.foreversixty.app.raids.MemoryRaidCache
import gg.foreversixty.app.raids.clock
import gg.foreversixty.app.raids.makeController
import gg.foreversixty.app.raids.flows.ApplicantModel
import gg.foreversixty.app.raids.flows.RaidTabActions
import gg.foreversixty.app.raids.flows.RaidTabExtras
import gg.foreversixty.app.raids.flows.RaidTabPresenter
import gg.foreversixty.app.raids.flows.RaidTabScreen
import gg.foreversixty.app.raids.logic.PlannedRaids
import gg.foreversixty.app.raids.logic.RaidsTabModel
import gg.foreversixty.app.raids.logic.RaidsTabState
import gg.foreversixty.app.raids.resources
import gg.foreversixty.app.testing.BoardDay
import gg.foreversixty.app.testing.PARITY_PIXEL_9
import gg.foreversixty.app.testing.STRICT_SNAPSHOT
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The dark-ledger boards android-1, 2, 4, 5 and 6 (design/mocks/apps/dark-ledger), drawn by the app's own
 * composers from the shared contract fixtures through [BoardApi] at the board clock ([BoardDay.NOW]),
 * the way iOS's ledger captures read them. android-3 is RaidScreenshotTest's `raid-page-board-and`, the
 * lock board LiveScreenshotTest's push and WidgetScreenshotTest's widgets, from the same files.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PARITY_PIXEL_9)
class BoardCaptureTest {
    @get:Rule val compose = createComposeRule()

    private val res get() = resources()
    private val character get() = BoardApi.character
    private val now = BoardDay.NOW

    /** The Raid tab's model over the fixtures, loaded for Gorvash: the guild, its raids, the account. */
    private val tab: RaidsTabModel by lazy {
        RaidsTabModel(BoardApi.raids, MemoryRaidCache(), res, { now }).also {
            it.currentKey = character.key
            runBlocking { it.load() }
        }
    }
    private val content get() = (tab.state as RaidsTabState.Loaded).content
    private val badge: RaidBadge by lazy { BoardApi.get(ApiEndpoints.getGuildRaidBadge(BoardApi.guildId)) }
    private val activity: ActivityFeature by lazy {
        ActivityFeature(LiveActivityService(BoardApi.client), { true }).also { runBlocking { it.load() } }
    }
    private val home: CharacterHome by lazy { BoardApi.get(characterEndpoint(ApiEndpoints::getCharacterHome)) }
    private val badges get() = TabBadges(guild = badge.count, activity = activity.unread)

    @Test fun home() = capture("android-1-home", ForeverTab.Home) {
        HomeFlowScreen(homeView(), HomeActions()) { CharacterBar(character, res.getString(R.string.app_name), brand = true) }
    }

    @Test fun guild() = capture("android-2-guild", ForeverTab.Guild) {
        val view = requireNotNull(RaidTabPresenter(res, clock(), now).view(tab.state, makeController(BoardDay.raid, now = now), badge, hasExtras = true, extras = guildExtras()))
        RaidTabScreen(view, RaidTabActions(), topBar = { CharacterBar(character, res.getString(R.string.tab_guild)) })
    }

    @Test fun gear() = capture("android-4-gear", ForeverTab.Gear) {
        val selection = requireNotNull(BisSelection.forCharacter(character, BisTestData.catalog()))
        GearFlowScreen(
            gearContent(selection),
            home.dataBuild,
            GearActions(),
            portrait = painterResource(requireNotNull(crestOf(selection.classSlug))),
            topBar = { CharacterBar(character, res.getString(R.string.tab_gear)) },
        )
    }

    @Test fun activity() = capture("android-5-activity", ForeverTab.Activity) {
        ActivityScreen(activity.state, ActivityFilter.All, home.dataBuild, now, BoardDay.ZONE, ActivityActions()) {
            CharacterBar(character, res.getString(R.string.tab_activity))
        }
    }

    @Test fun drawer() = capture("android-6-drawer", tab = null) {
        val devices = BoardApi.get(ApiEndpoints.listDevices())
        ProfileMenu(MenuModel.of(BoardApi.me, character, now), MenuFixtures.lines.copy(devices = devices.size), MenuActions(), Modifier.width(DRAWER_WIDTH))
    }

    /** Home as HomeFlowRoute's `homeView` composes it: the sections, the raid card, the upgrades, New for you. */
    private fun homeView(): HomeView {
        val sections = BoardApi.get(ApiEndpoints.getHome(character.key)).sections
        val words = RaidCardWords(res, clock(), now)
        val card = PlannedRaids(content.planned, now).next?.let { words.card(it, content.head.name, character.key, null, badge, character.faction) }
        val rows = (activity.state as gg.foreversixty.app.activity.ActivityState.Loaded).rows
        val composer = HomeComposer(res, now, BoardDay.ZONE)
        val inputs = HomeInputs(sections, home, null, card, null, rows, activity.unread, firstRaids = null)
        return HomeView.Blocks(composer.head(HomeCharacter.from(character)), composer.blocks(inputs), home.dataBuild)
    }

    /** What RaidsFeature.refreshExtras reads for an officer: the newest applicant, Ready, Setup, loot and the roster. */
    private fun guildExtras(): RaidTabExtras {
        val guild = BoardApi.guildId
        val applicant = BoardApi.get(ApiEndpoints.listGuildApplications(guild)).rows
            .filter { it.status == ApplicantModel.PENDING }
            .maxByOrNull { it.createdAt }
        val next = PlannedRaids(content.planned, now).next
        val ready = next?.let { BoardApi.get(characterEndpoint { region, ruleset, name -> ApiEndpoints.getCharacterReady(region, ruleset, name, it.id) }) }
        return RaidTabExtras(
            applicant = applicant,
            ready = ready,
            setup = BoardApi.get(ApiEndpoints.getGuildSetup(guild)),
            lootNights = BoardApi.get(ApiEndpoints.getGuildLootNights(guild)),
            home = BoardApi.get(ApiEndpoints.getGuildHome(guild)),
            yourKeys = tab.accountKeys,
        )
    }

    /** Gear as GearRoute composes it: the character's list, its gains and Where to go from the loot file. */
    private fun gearContent(selection: BisSelection) = run {
        val file = BisTestData.bis()
        val band = requireNotNull(file.band(selection.range, selection.faction)) { "no ${selection.range} list for ${selection.faction}" }
        val worn = character.build?.gear?.values?.toSet().orEmpty()
        val specLabel = res.getString(R.string.bis_specChip, BisTestData.catalog().spec(selection.spec)?.name ?: selection.spec, character.className.orEmpty().replaceFirstChar(Char::titlecase))
        val list = BisListBuilder(res, BisTestData.items().items, worn, BoardDay.ZONE).list(file, band, specLabel, BisLabels.range(res, selection.range))
        val loot = BisTestData.fixture("cdn.loot", LootFile.serializer())
        val picks = WhereToGo.picks(home.upgrades, band.slots, WhereToGo.sources(loot))
        GearComposer(res, now).content(list, selection.faction, home.upgrades, picks, home, setDps = band.setDps)
    }

    /** An endpoint for the character's `{region}/{ruleset}/{name}` path, from its key. */
    private fun <T> characterEndpoint(build: (String, String, String) -> T): T {
        val (region, ruleset, name) = character.key.split('/')
        return build(region, ruleset, name)
    }

    /** One board: the theme on the ground, the tab shell with the fixtures' badges, the repo's game icons. */
    private fun capture(name: String, tab: ForeverTab?, content: @Composable () -> Unit) {
        compose.setContent {
            StatusBarInset()
            ForeverTheme {
                Box(Modifier.fillMaxSize().screenGround()) {
                    CompositionLocalProvider(
                        LocalOpenMenu provides {},
                        LocalRaidIconBuild provides home.dataBuild,
                        LocalItemIconPainter provides HomeFixtures.repoIcons,
                    ) {
                        if (tab == null) content() else ForeverTabScaffold(selected = tab, onSelect = {}, badges = badges) { content() }
                    }
                }
            }
        }
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("src/test/screenshots/board/$name.png", roborazziOptions = STRICT_SNAPSHOT)
    }

    /**
     * The phone's status bar as the boards draw it: Robolectric reports no inset, so the tab bars would
     * sit under the capture's top edge. The insets go to the view the way the system sends them.
     */
    @Composable
    private fun StatusBarInset() {
        val view = LocalView.current
        val top = with(LocalDensity.current) { STATUS_BAR.roundToPx() }
        LaunchedEffect(view, top) {
            val insets = WindowInsetsCompat.Builder().setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, top, 0, 0)).build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
    }

    private companion object {
        /** The drawer's width: 85% of 412. */
        val DRAWER_WIDTH = 350.dp

        /** A Pixel's status bar. */
        val STATUS_BAR = 24.dp
    }
}
