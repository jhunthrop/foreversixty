package gg.foreversixty.app.home.flows

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.activity.ActivityFixtures
import gg.foreversixty.app.flows.ClockPart
import gg.foreversixty.app.flows.TallyItem
import gg.foreversixty.app.items.ItemLook
import gg.foreversixty.app.items.LocalItemIconPainter
import gg.foreversixty.app.menu.LocalOpenMenu
import gg.foreversixty.app.menu.CharacterBar
import gg.foreversixty.app.menu.LocalPortraitPainter
import gg.foreversixty.app.menu.MenuFixtures
import gg.foreversixty.app.model.AccountCharacter
import gg.foreversixty.app.model.ActivityRow
import gg.foreversixty.app.navigation.ForeverTab
import gg.foreversixty.app.navigation.ForeverTabScaffold
import gg.foreversixty.app.navigation.TabBadges
import gg.foreversixty.app.raids.logic.SignupState
import gg.foreversixty.app.raids.logic.StatusLine
import gg.foreversixty.app.testing.BoardDay
import gg.foreversixty.app.testing.PARITY_PIXEL_9
import gg.foreversixty.app.testing.ParityCheck
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Home's mocked moments (design/mocks/ws_app_flows.py `HOME`) inside the tab shell. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PARITY_PIXEL_9)
class HomeParityTest {
    @get:Rule val compose = createComposeRule()

    @Test fun raidDay() = state("home-raid-day", HomeFixtures.raidDay(), raid = 1)

    @Test fun raidDayAt2() = state("home-raid-day", HomeFixtures.raidDay(), raid = 1, fontScale = 2f)

    @Test fun raidDayLate() = state("home-raid-day-late", HomeFixtures.raidDay(answer = SignupState.Late, lateOpen = true))

    @Test fun raidDayOfficer() = state("home-raid-day-officer", HomeFixtures.raidDay(SignupState.In, officer = true), raid = 6)

    @Test fun raidLive() = state("home-raid-live", HomeFixtures.raidLive())

    @Test fun afterRaid() = state("home-after-raid", HomeFixtures.afterRaid())

    @Test fun normalDay() = state("home-60", HomeFixtures.normalDay(), raid = 1)

    @Test fun normalDayAt1_5() = state("home-60", HomeFixtures.normalDay(), raid = 1, fontScale = 1.5f)

    @Test fun normalDayAt2() = state("home-60", HomeFixtures.normalDay(), raid = 1, fontScale = 2f)

    @Test fun normalDayAnswered() = state("home-60-answered", HomeFixtures.normalDay(SignupState.In))

    @Test fun noGuild() = state("home-noguild", HomeFixtures.noGuild(), activity = 2)

    @Test fun leveling() = state("home-34", HomeFixtures.leveling(), activity = 1)

    @Test fun loading() = state("home-loading", HomeView.Loading(HomeFixtures.head), activity = 0)

    @Test fun error() = state("home-error", HomeView.Failed(HomeFixtures.head), activity = 0)

    @Test fun noCharacter() = state("home-new", HomeView.NoCharacter, activity = 0)

    private fun state(screen: String, view: HomeView, raid: Int = 0, activity: Int = 3, fontScale: Float = 1f) =
        ParityCheck.state(compose, screen, fontScale = fontScale) {
            Tab(TabBadges(guild = raid, activity = activity)) {
                HomeFlowScreen(view, HomeActions()) {
                    CompositionLocalProvider(LocalOpenMenu provides {}, LocalPortraitPainter provides MenuFixtures.repoPortraits) { CharacterBar(barFor(view), "Forever Sixty", brand = true) }
                }
            }
        }

    /** The bar's character: none before one arrives, Felsnap while leveling, else Gorvash. */
    private fun barFor(view: HomeView): AccountCharacter? {
        val name = when (view) {
            HomeView.NoCharacter -> return null
            is HomeView.Blocks -> view.head.name
            is HomeView.Loading -> view.head.name
            is HomeView.Failed -> view.head.name
        }
        return MenuFixtures.all.first { it.name == name }
    }

    @Composable
    private fun Tab(badges: TabBadges, content: @Composable () -> Unit) {
        ForeverTabScaffold(selected = ForeverTab.Home, onSelect = {}, badges = badges) {
            // The game icons from the repo's build data, as the Home screenshot test paints them.
            CompositionLocalProvider(LocalItemIconPainter provides gg.foreversixty.app.home.HomeFixtures.repoIcons) { content() }
        }
    }
}

/** The board day (BoardDay): Gorvash, Fury Warrior 60 and officer of Olympus XXVII; Onyxia's Lair, Sat 19 Dec, 7:00 pm CST. */
object HomeFixtures {
    private const val BUILD = ActivityFixtures.BUILD
    private const val ONY = "inv_misc_head_dragon_black"
    private const val SYNCED = BoardDay.SYNCED

    val head = HomeHead(BoardDay.CHARACTER, "warrior", listOf("Level 60 Fury Warrior", "item level ${BoardDay.ITEM_LEVEL}"))
    private val felsnap = HomeHead("Felsnap", "hunter", listOf("Level 34 Beast Mastery Hunter", "6 levels to the 40 list"))

    private fun upgrade(name: String, quality: Int, icon: String, source: String, gain: String) =
        UpgradeLine(ItemLook(name.hashCode(), name, quality, icon), source, gain, "DPS", "head", null, source)

    private val raidUpgrades = listOf(
        upgrade("Lionheart Helm", 4, "inv_helmet_36", "Head · Blacksmithing", "+14.5"),
        upgrade("Don Julio's Band", 4, "inv_jewelry_ring_35", "Finger · Frostwolf Clan", "+6.8"),
        upgrade("Ironwood Blade", 4, "inv_sword_07", "Main hand · Blacksmithing", "+5.9"),
    )

    private fun upgrades(bestRun: Boolean) =
        HomeBlock.Upgrades(
            raidUpgrades,
            if (bestRun) upgrade("Blackcrow", 3, "inv_weapon_crossbow_02", "Best run · Blackrock Spire · 8%", "+1.9") else null,
            BUILD,
            meta = UPGRADES_META,
            synced = SYNCED,
        )

    /** A feed row with its body and, on New for you, its when on its own meta line (row 3). */
    private fun act(id: Long, icon: String, title: String, line: String, unread: Boolean, age: String? = null) = HomeActivityRow(
        ActivityRow(id = id, kind = "x", group = "gear", title = title, body = "", link = "", occurredAt = "2026-11-06T10:00:00Z", read = !unread, icon = icon),
        line,
        age,
    )

    private val dayRows = listOf(
        act(8, "ability_warrior_innerrage", "Kaelra passed you in the guild sims", "1,012 DPS, you are #7 of 14", true, "1 h ago"),
        act(3, ONY, "Healers short for Onyxia tonight", "2 of 8 missing", true, "2 h ago"),
        act(4, "inv_misc_pocketwatch_01", "Sim done: ${BoardDay.SIM_DPS} DPS ±6", "+21 vs your last", true, "3 h ago"),
    )

    private fun newForYou(rows: List<HomeActivityRow> = dayRows, unread: Int = 3) = HomeBlock.Activity(rows, unread)

    private val tally = listOf(
        TallyItem("Tanks", BoardDay.TANKS, BoardDay.TANKS_WANT),
        TallyItem("Healers", BoardDay.HEALERS, BoardDay.HEALERS_WANT),
        TallyItem("Damage", BoardDay.DAMAGE, BoardDay.DAMAGE_WANT),
    )

    /** `23 in, 1 late`. */
    private const val COMING = "${BoardDay.GOING} in, ${BoardDay.LATE} late"

    /** Every upgrade but Molten Heart of the Mountain, whose effect the engine does not model. */
    const val UPGRADES_META = "11 upgrades · +44.3 DPS"

    /** An officer's open items: the 5 who have not answered, the healer gap, Mirelle's application. */
    val OFFICER = OfficerItems("${BoardDay.NOT_ANSWERED} have not answered, 1 of them a healer", "Healers short by 2", "1 applicant", "Mirelle, Holy Priest 60, 2 min ago")

    fun raid(answer: SignupState? = null, lateOpen: Boolean = false, officer: Boolean = false) = RaidCardModel(
        raidId = 41,
        icon = ONY,
        eyebrow = "${BoardDay.GUILD} · Onyxia's Lair tonight",
        clock = listOf(ClockPart("%02d".format(BoardDay.HOURS), "hours"), ClockPart("%02d".format(BoardDay.MINUTES), "min")),
        clockLabel = "${BoardDay.HOURS} hours ${BoardDay.MINUTES} minutes",
        aside = BoardDay.WHEN,
        title = "Onyxia's Lair · ${BoardDay.WHEN}",
        // AS5: once answered the segmented control is the answer; the line only names the character.
        sub = if (answer == null) "$COMING · you have not answered, as ${BoardDay.CHARACTER}, ${BoardDay.ROLE}" else "$COMING · ${BoardDay.WHO}",
        me = if (answer == null) "You have not answered, as ${BoardDay.CHARACTER}, ${BoardDay.ROLE}" else BoardDay.WHO,
        answer = answer,
        lateOpen = lateOpen,
        lateMinutes = 30.takeIf { answer == SignupState.Late },
        tally = tally,
        ready = ReadyLine("2 things before you pull", "No flask in your bags; boots not enchanted · from your last log-out, 2\u00a0h ago"),
        officer = if (officer) OFFICER else null,
        zone = "Onyxia's Lair",
        place = "${BoardDay.GUILD} · ${BoardDay.WHEN}",
        // A Late just answered shows its save under the answers (mock m-android-home-late).
        control = if (answer == SignupState.Late && lateOpen) AnswerControl(status = StatusLine.Saved("Saved.")) else AnswerControl(),
    )

    fun raidDay(answer: SignupState? = null, lateOpen: Boolean = false, officer: Boolean = false) =
        HomeView.Blocks(head, listOf(HomeBlock.NextRaidCard(raid(answer, lateOpen, officer)), upgrades(bestRun = false), newForYou()), BUILD)

    fun raidLive() = HomeView.Blocks(
        head,
        listOf(
            HomeBlock.RaidLive(RaidLiveModel(41, "${BoardDay.GUILD} · Onyxia's Lair in progress", "Pulled 1 h 12 min ago · $COMING · you are In as ${BoardDay.CHARACTER}, ${BoardDay.ROLE}")),
            newForYou(
                listOf(
                    act(9, ONY, "Brightwen is Late, 15 min", "Onyxia's Lair", true, "4 min ago"),
                    act(10, ONY, "Selka is In", "Restoration Druid", true, "20 min ago"),
                    act(3, ONY, "Healers short for Onyxia tonight", "3 of 8 missing", false, "3 h ago"),
                ),
            ),
        ),
        BUILD,
    )

    fun afterRaid() = HomeView.Blocks(
        head,
        listOf(
            HomeBlock.LastNight(
                listOf(
                    act(7, "inv_axe_09", "You got Deathbringer", "Onyxia · main hand, +12.6 DPS over your worn Ravencrest's Legacy", true),
                    act(6, ONY, "Onyxia's Lair report ready", "87th percentile, your best on Onyxia so far · the coach has 2 notes", true),
                ),
                simAgain = true,
            ),
            upgrades(bestRun = true),
            newForYou(
                listOf(
                    act(8, "ability_warrior_innerrage", "Kaelra passed you in the guild sims", "1,012 DPS, you are #7 of 14", true, "8 h ago"),
                    act(4, "inv_misc_pocketwatch_01", "Sim done: 949 DPS ±6", "+21 vs your last", false, "6:02 pm"),
                    act(1, "inv_misc_book_09", "Fury Warrior BiS changed", "A new pick for Hands", false, "Tue"),
                ),
            ),
        ),
        BUILD,
    )

    fun normalDay(answer: SignupState? = null) =
        HomeView.Blocks(head, listOf(upgrades(bestRun = true), HomeBlock.NextRaidLine(raid(answer)), newForYou()), BUILD)

    fun noGuild() = HomeView.Blocks(
        head,
        listOf(
            upgrades(bestRun = true),
            newForYou(unread = 2),
            HomeBlock.FindGuild("Join a guild to sign up for its raids here."),
        ),
        BUILD,
    )

    fun leveling() = HomeView.Blocks(
        felsnap,
        listOf(
            HomeBlock.Upgrades(
                listOf(
                    upgrade("Felbough Arm", 3, "inv_spear_08", "Main hand · Fel Ancient, Ashenvale", "+1.3"),
                    upgrade("Cartilage Shapers", 3, "inv_gauntlets_18", "Hands · quest, Lyn the Ignored", "+0.8"),
                    upgrade("Ring of Precision", 3, "inv_jewelry_ring_14", "Finger · Blackfathom Deeps", "+0.6"),
                ),
                upgrade("Ring of Precision", 3, "inv_jewelry_ring_14", "Best run · Blackfathom Deeps", "+0.6"),
                BUILD,
                meta = "6 upgrades · +3.1 DPS",
                synced = SYNCED,
            ),
            newForYou(
                listOf(
                    act(5, "inv_misc_book_09", "Level 34: your 30 to 39 list", "Beast Mastery Hunter", true, "2 h ago"),
                    act(4, "inv_misc_pocketwatch_01", "Sim done: 58.4 DPS ±1", "+3.1 vs your last", false, "6:02 pm"),
                    act(2, "inv_misc_book_09", "Beast Mastery Hunter moved to A", "Leveling tiers, 30 to 39", false, "Sun"),
                ),
                unread = 1,
            ),
        ),
        BUILD,
    )
}
