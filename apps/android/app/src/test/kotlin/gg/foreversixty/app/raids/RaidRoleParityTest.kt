package gg.foreversixty.app.raids

import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.raids.logic.ComingCounts
import java.io.File
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith

/**
 * The cross-surface parity check: docs/contracts/fixtures/role-parity.json names one raid and the
 * role numbers every surface must give for it. Web (compGaps), Discord (the roster headings), the
 * addon payload (raid_roster) and iOS (RaidRoleParityTests) read the same file, so a surface that
 * counts Late into a role fails here and there alike.
 */
@RunWith(AndroidJUnit4::class)
class RaidRoleParityTest {
    @Test
    fun `cross-surface parity - roles count Going only, the late stand beside their role`() {
        val parity = Json.parseToJsonElement(File(PARITY_PATH).readText()).jsonObject
        val raidName = parity.getValue("raid").jsonPrimitive.content.removePrefix(APP_PREFIX).removeSuffix(JSON_SUFFIX)
        val counts = ComingCounts.of(RaidFixture.raid(raidName))
        assertEquals(roles(parity.getValue("going").jsonObject), ComingCounts.Roles(counts.tanks, counts.healers, counts.melee, counts.ranged))
        assertEquals(roles(parity.getValue("late").jsonObject), counts.late)
    }

    private fun roles(o: JsonObject) = ComingCounts.Roles(
        o.getValue("tanks").jsonPrimitive.int,
        o.getValue("healers").jsonPrimitive.int,
        o.getValue("melee").jsonPrimitive.int,
        o.getValue("ranged").jsonPrimitive.int,
    )

    private companion object {
        /** From apps/android/app, the unit tests' working directory, to the repo's contract fixtures. */
        const val PARITY_PATH = "../../../docs/contracts/fixtures/role-parity.json"
        const val APP_PREFIX = "app/"
        const val JSON_SUFFIX = ".json"
    }
}
