package gg.foreversixty.app.tiers

import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.gear.tiers.GearSegments
import gg.foreversixty.app.gear.tiers.GearTiersScreen
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/** Ruling 11: Gear carries a Tier lists segment beside the character's list. */
@RunWith(AndroidJUnit4::class)
class GearShowsTiersSegmentTest {
    @get:Rule val compose = createComposeRule()

    @Test fun `Gear's segments are BiS and Tier lists, and Tier lists switches the face`() {
        val feature = TiersFeature(FakeStaticFiles())
        compose.setContent { ForeverTheme { GearSegments(feature.segment) { feature.segment = it } } }
        compose.onNodeWithText("BiS").assertExists()
        compose.onNodeWithText("Tier lists").performClick()
        assertEquals(GearSegment.Tiers, feature.segment)
    }

    @Test fun `the Tier lists face draws the active build's list, your spec called out`() {
        val feature = TiersFeature(FakeStaticFiles(), now = { TiersTestData.now })
        compose.setContent {
            ForeverTheme { GearTiersScreen(feature, TiersTestData.spec(TiersTestData.FIRE), "horde", openBis = {}, topBar = {}) }
        }
        compose.waitUntil(TIMEOUT) { feature.tiers is gg.foreversixty.app.tiers.logic.Loadable.Loaded }
        compose.onNodeWithText("Fire Mage is ", substring = true).assertExists()
    }

    private companion object {
        const val TIMEOUT = 5_000L
    }
}
