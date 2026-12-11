package gg.foreversixty.app.activity

import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.activity.changes.ChangeTag
import gg.foreversixty.app.activity.changes.Changes
import gg.foreversixty.app.activity.changes.ChangesFeature
import gg.foreversixty.app.activity.changes.KeyDates
import gg.foreversixty.app.raids.resources
import gg.foreversixty.app.tiers.FakeStaticFiles
import gg.foreversixty.app.tiers.TiersTestData
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.StaticDates
import java.time.LocalDate
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/** What changed (spec F9.5), now a section of Activity (ruling 11). */
@RunWith(AndroidJUnit4::class)
class ChangesTest {
    @Test
    fun `key dates drop the past, keep the order of iso, and run while in progress`() {
        val rows = KeyDates.upcoming(TiersTestData.dates(), LocalDate.of(2026, 11, 1))
        assertEquals(listOf("Oct 27", "Dec 9"), rows.map { it.date.key })
        assertEquals("Name reservation open through Nov 3", rows[0].running)
        assertNull(rows[0].note)
        assertNull(rows[1].running)
        assertEquals(rows[1].date.note, rows[1].note)
        val shuffled = KeyDates.upcoming(TiersTestData.dates().reversed(), LocalDate.of(2026, 9, 1))
        assertEquals(shuffled.map { it.date.iso }, shuffled.map { it.date.iso }.sorted())
    }

    @Test
    fun `changelog rows carry their month and day and a Site or Game tag`() {
        val entry = TiersTestData.changelog().entries.first()
        assertEquals("28 Oct", StaticDates.monthDay(entry.date))
        assertEquals(ChangeTag.Site, Changes.tag(entry))
        assertEquals(ChangeTag.Game, Changes.tag(entry.copy(kind = "patch")))
        assertEquals("Site", Changes.tagWord(resources(), ChangeTag.Site))
        assertEquals("Game", Changes.tagWord(resources(), ChangeTag.Game))
    }

    @Test
    fun `what changed loads its own regions, and offline with nothing saved says so`() = runTest {
        val changes = ChangesFeature(FakeStaticFiles())
        changes.load()
        assertTrue(changes.changelog is Loadable.Loaded)
        assertTrue(changes.dates is Loadable.Loaded)
        val offline = ChangesFeature(FakeStaticFiles().apply { this.offline = true })
        offline.load()
        assertEquals(Loadable.NotCached, offline.changelog)
    }
}
