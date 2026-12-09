package gg.foreversixty.app.raids.logic

import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.home.flows.RaidCardWords
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.raids.RaidTime
import gg.foreversixty.app.raids.clock
import gg.foreversixty.app.raids.flows.RaidRoleLines
import gg.foreversixty.app.raids.resources
import gg.foreversixty.app.model.RaidCompTarget
import gg.foreversixty.app.model.RaidGroupCounts
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Round 3 row 1 and the web/Discord role rule: one count model, each role counts Going only (short is
 * the target less Going), the Late answers stand beside it by role, `Damage N` is melee plus ranged, and
 * Home reads what the Raid tab reads.
 */
@RunWith(AndroidJUnit4::class)
class ComingCountsTest {
    private val raid = RaidFixture.raid()

    @Test fun `roles count Going only, the Late answers beside them by role`() {
        val counts = ComingCounts.of(raid)
        assertEquals(counts.melee + counts.ranged, counts.damage)
        assertEquals(ComingCounts(tanks = 3, healers = 6, melee = 6, ranged = 8, late = ComingCounts.Roles(0, 0, 1, 0)), counts)
    }

    @Test fun `the raid's late_groups name the Late roles`() {
        val late = RaidGroupCounts(tanks = 0, healers = 1, melee = 0, ranged = 0)
        val counts = ComingCounts.of(raid.copy(counts = raid.counts.copy(lateGroups = late)))
        assertEquals(ComingCounts.Roles(0, 1, 0, 0), counts.late)
        assertEquals(6, counts.melee)
    }

    @Test fun `Home's meters read Going against the target, short the target less Going, and 1 late`() {
        val target = RaidCompTarget(tanks = 4, healers = 8, melee = 12, ranged = 16, source = "raid")
        val tally = RaidCardWords(resources(), clock(), RaidTime.now).roleTally(raid.copy(compTarget = target))
        assertEquals(listOf("3/4", "6/8", "6/12", "8/16"), tally.map { it.ratio })
        val melee = tally[2]
        assertEquals(6, melee.short)
        assertEquals("1 late", melee.lateWords(resources()))
        assertEquals("6 of 12 · 6 short · 1 late", melee.count(resources()))
        assertEquals(null, tally[0].lateWords(resources()))
    }

    @Test fun `the Raid tab's Damage total equals its own melee and ranged split`() {
        val damage = RaidRoleLines(resources()).of(raid).last()
        val match = requireNotNull(Regex("""(\d+) melee, (\d+) ranged""").find(requireNotNull(damage.split)))
        val (melee, ranged) = match.destructured
        assertEquals(melee.toInt() + ranged.toInt(), damage.have)
    }

    @Test fun `Home's tally agrees with the Raid tab's, its melee and ranged splitting the damage line`() {
        val home = RaidCardWords(resources(), clock(), RaidTime.now).roleTally(raid).map { it.have }
        val tab = RaidRoleLines(resources()).of(raid).map { it.tally.have }
        val (tanks, healers, melee, ranged) = home
        assertEquals(tab, listOf(tanks, healers, melee + ranged))
        val counts = ComingCounts.of(raid)
        assertEquals(listOf(counts.tanks, counts.healers, counts.melee, counts.ranged), home)
    }

    @Test fun `bench and out never count, and a damage sign-up without a melee group reads ranged`() {
        val odd = raid.copy(signups = raid.signups.map { if (it.state == "in" && it.group == "melee") it.copy(group = "dps") else it })
        val counts = ComingCounts.of(odd)
        assertEquals(0, counts.melee)
        assertEquals(14, counts.ranged)
    }
}
