package gg.foreversixty.app.raids.flows

import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.guild.GuildFixture
import gg.foreversixty.app.model.LootNights
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.raids.logic.RaidClock
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.time.Instant
import java.time.ZoneOffset

/** The Guild tab's sections (spec 2026-11-10-guild-tab.md section 2) from guild.home.roster: 38 members, 30 at 60, 5 at 55 to 59. */
@RunWith(AndroidJUnit4::class)
class GuildTabSectionsTest {
    private val res = ApplicationProvider.getApplicationContext<android.content.Context>().resources
    private val now = Instant.parse("2026-12-17T12:00:00Z")
    private val presenter = GuildTabPresenter(res, RaidClock(res, ZoneOffset.UTC), now, ZoneOffset.UTC)
    private val viewer = "us/pvp/obnoxious-yell"

    private fun sections(level: Int, loot: LootNights? = null, yours: Set<String> = emptySet(), key: String = viewer) =
        requireNotNull(
            presenter.sections(GuildTabInputs(GuildFixture.home(), level = level, characterKey = key, lootNights = loot, yourKeys = yours), "OLYMPUS XXVII"),
        )

    @Test fun `under 60 the guild leads, the spread names your level, Close to 60 never repeats Recently on`() {
        val s = sections(36)
        assertTrue(s.leveler)
        assertEquals(GuildSpread(30, 5, 36, "your level", own = true), s.spread)
        assertTrue(s.close.all { (it.trail.toIntOrNull() ?: 0) in 55..59 })
        assertTrue(s.close.map { it.name }.intersect(s.recent.map { it.name }.toSet()).isEmpty())
        assertNull(s.lootNight)
    }

    @Test fun `the head's level split buckets every member, the below bucket only when it has any`() {
        val home = GuildFixture.home()
        val levels = home.members.map { it.level }
        val atCap = levels.count { (it ?: 0) >= 60 }
        val close = levels.count { it != null && it in 55..59 }
        val below = home.members.size - atCap - close
        val expected = listOfNotNull("$atCap at 60", "$close at 55 to 59", "$below below 55".takeIf { below > 0 }).joinToString(" · ")
        assertEquals(expected, sections(60).head.levels)
    }

    @Test fun `at 60 the spread names the raiders and the newest loot night lists its drops`() {
        val s = sections(60, RaidFixture.load(LootNights.serializer(), "guild.loot.nights"))
        assertFalse(s.leveler)
        assertEquals("raiders", s.spread?.thirdLabel)
        val drops = requireNotNull(s.lootNight).drops
        assertEquals(listOf("Kraggor", null), drops.map { it.winner })
        assertTrue(s.close.isEmpty())
    }

    @Test fun `your own award is marked yours, anyone else's is not`() {
        val drops = requireNotNull(sections(60, RaidFixture.load(LootNights.serializer(), "guild.loot.nights"), setOf("us/pvp/kraggor")).lootNight).drops
        assertEquals(listOf(true, false), drops.map { it.yours })
    }

    @Test fun `Gear gaps are the three largest, largest first, each in the addon's unit`() {
        val gaps = presenter.gearGaps(GuildFixture.home())
        assertEquals(listOf("Rainspeaker" to "4 HPS", "Ursoka" to "4 DPS", "Ombrewood" to "4 HPS"), gaps.map { it.name to it.trail })
    }

    @Test fun `a gap reads HPS for a healer, DPS for any other spec, points with no spec`() {
        assertEquals("41 HPS", presenter.gapWords(41, "healer", "Restoration"))
        assertEquals("22 DPS", presenter.gapWords(22, "dps", "Frost"))
        assertEquals("9 pts", presenter.gapWords(9, null, null))
    }

    @Test fun `your attendance reads your own nights`() {
        assertEquals("3 of 8 nights", sections(60, key = "us/pvp/gorvash").yourAttendance?.trail)
    }

    @Test fun `the head names the realm in the site's words`() {
        assertEquals("US PvP", GuildTabPresenter.realm("us", "pvp"))
        assertEquals("EU Hardcore", GuildTabPresenter.realm("eu", "hardcore"))
        assertTrue(sections(60).head.line.endsWith("US PvP"))
    }

    @Test fun `seen ages read without a Seen word`() {
        assertTrue(sections(60).recent.none { it.trail.startsWith("Seen") })
    }

    @Test fun `a report's length in hours and minutes`() {
        assertEquals("1 h 32 min", presenter.duration(5_520_000))
        assertEquals("41 min", presenter.duration(2_460_000))
    }
}
