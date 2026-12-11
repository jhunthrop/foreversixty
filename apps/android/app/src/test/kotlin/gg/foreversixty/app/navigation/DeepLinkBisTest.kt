package gg.foreversixty.app.navigation

import gg.foreversixty.app.bis.BisRange
import gg.foreversixty.app.bis.BisSelection
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** Raid first: a BiS link names a spec only and opens its level 60 raid list in Gear. */
class DeepLinkBisTest {
    @Test
    fun `app bis warrior-fury opens Gear on warrior fury 60`() {
        val link = DeepLink.parse("https://foreversixty.gg/app/bis/warrior-fury")
        assertEquals(DeepLink.Bis("warrior-fury"), link)
        val selection = BisSelection.forSpecKey((link as DeepLink.Bis).spec, "alliance")
        assertEquals(BisSelection("warrior", "warrior-fury", BisRange.RAID_LIST, "alliance"), selection)
    }

    @Test
    fun `with no faction known the list is Horde's`() {
        assertEquals("horde", BisSelection.forSpecKey("mage-fire", null).faction)
    }

    @Test
    fun `guide, planner and build links no longer parse`() {
        listOf("/app/guides", "/app/guides/warrior/fury", "/app/planner/warrior", "/app/builds", "/b/abc", "/guides/warrior/fury")
            .forEach { assertNull(it, DeepLink.parse("https://foreversixty.gg$it")) }
    }
}
