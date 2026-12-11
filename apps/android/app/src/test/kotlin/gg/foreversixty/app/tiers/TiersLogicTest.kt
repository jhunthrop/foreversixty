package gg.foreversixty.app.tiers

import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.raids.resources
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.TierChoice
import gg.foreversixty.app.tiers.logic.TierTone
import gg.foreversixty.app.tiers.logic.Tiers
import gg.foreversixty.app.tiers.logic.TiersCopy
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/** The tier lists' logic (spec F9.4), now Gear's Tier lists segment (ruling 11). */
@RunWith(AndroidJUnit4::class)
class TiersLogicTest {
    private fun copy() = TiersCopy(resources())

    @Test
    fun `the tier list opens on the character's role and faction, else DPS and Horde`() {
        assertEquals(TierChoice("dps", "horde"), Tiers.defaultChoice(TiersTestData.spec(TiersTestData.FIRE), "horde"))
        assertEquals(TierChoice("tank", "horde"), Tiers.defaultChoice(TiersTestData.spec(TiersTestData.PROTECTION), "horde"))
        assertEquals(TierChoice("tank", "alliance"), Tiers.defaultChoice(TiersTestData.spec(TiersTestData.PROTECTION), "alliance"))
        assertEquals(TierChoice("dps", "horde"), Tiers.defaultChoice(null, null))
    }

    @Test
    fun `rows keep the file's order and letters, mark ties and your row`() {
        val list = Tiers.list(TiersTestData.tiers(), TierChoice("dps", "horde"))
        val rows = Tiers.rows(list, TiersTestData.FIRE)
        assertEquals(list.rows.map { it.rank }, rows.map { it.row.rank })
        assertEquals("Top", rows.first().gap)
        assertEquals(TierTone.Legendary, rows.first().tone)
        val tied = rows.first { it.row.tie != null }
        assertEquals("≈ ${tied.row.gapText}", tied.gap)
        assertEquals(listOf(TiersTestData.FIRE), rows.filter { it.isYours }.map { it.row.spec })
        assertEquals(TierTone.Muted, Tiers.tone("D"))
        assertEquals(TierTone.Epic, Tiers.tone("A"))
        assertEquals(TierTone.Rare, Tiers.tone("B"))
        assertEquals(TierTone.Uncommon, Tiers.tone("C"))
        assertNull(Tiers.tone(null))
    }

    @Test
    fun `the callout is your spec's row with the list's last note, and absent without one`() {
        val list = Tiers.list(TiersTestData.tiers(), TierChoice("dps", "horde"))
        val callout = requireNotNull(Tiers.callout(list, TiersTestData.FIRE))
        assertTrue(callout.row.title.startsWith("Fire Mage is "))
        assertEquals(list.notes.last(), callout.note)
        assertNull(Tiers.callout(list, null))
        assertNull(Tiers.callout(list, TiersTestData.PROTECTION))
    }

    @Test
    fun `tier rows read rank, letter, gap and race to TalkBack`() {
        val dps = Tiers.list(TiersTestData.tiers(), TierChoice("dps", "horde"))
        val rows = Tiers.rows(dps, null)
        assertEquals("Fury Warrior, rank 1 of 20, tier S, top spec, Troll", copy().tierLabel(rows[0], rows.size))
        val second = rows[1].row
        val gap = String.format(java.util.Locale.US, "%.1f", second.gapPercent)
        assertEquals("${second.name}, rank 2 of 20, tier ${second.tier}, $gap percent behind the top, ${second.race}", copy().tierLabel(rows[1], rows.size))
        val tied = rows.first { it.row.tie != null }
        assertTrue(copy().tierLabel(tied, rows.size).endsWith(", Within 1 percent of the next spec"))
        val tank = Tiers.rows(Tiers.list(TiersTestData.tiers(), TierChoice("tank", "horde")), null)
        assertEquals("Protection Warrior, rank 1 of 3, top spec, Tauren", copy().tierLabel(tank[0], tank.size))
        assertEquals("Healer", copy().role(TierChoice.HEALER))
        assertEquals("Alliance", copy().faction(TierChoice.ALLIANCE))
    }

    @Test
    fun `tiers load the active build's file and open offline from the saved copy`() = runTest {
        val files = FakeStaticFiles()
        val feature = TiersFeature(files)
        feature.load()
        assertTrue(feature.tiers is Loadable.Loaded)
        val offline = TiersFeature(FakeStaticFiles(files.cache).apply { this.offline = true })
        offline.load()
        assertTrue(offline.tiers is Loadable.Loaded)
        val never = TiersFeature(FakeStaticFiles().apply { this.offline = true })
        never.load()
        assertEquals(Loadable.NotCached, never.tiers)
    }
}
