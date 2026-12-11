package gg.foreversixty.app.tiers

import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import gg.foreversixty.app.bis.BisRange
import gg.foreversixty.app.bis.BisSelection
import gg.foreversixty.app.designsystem.ForeverTheme
import gg.foreversixty.app.gear.tiers.TierListActions
import gg.foreversixty.app.gear.tiers.TierListContent
import gg.foreversixty.app.gear.tiers.TierListState
import gg.foreversixty.app.model.TierRow
import gg.foreversixty.app.tiers.logic.Loadable
import gg.foreversixty.app.tiers.logic.TierChoice
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/** Ruling 11: a tier row opens that spec's level 60 raid list in Gear. */
@RunWith(AndroidJUnit4::class)
class TierRowOpensBisTest {
    @get:Rule val compose = createComposeRule()

    @Test fun `a tier row opens that spec's level 60 raid list`() {
        val opened = mutableListOf<TierRow>()
        compose.setContent {
            ForeverTheme {
                TierListContent(
                    TierListState(Loadable.Loaded(TiersTestData.tiers(), null), TierChoice(TierChoice.DPS, TierChoice.HORDE), null),
                    TiersTestData.now,
                    TierListActions(open = { opened += it }),
                )
            }
        }
        compose.onNodeWithContentDescription("Fury Warrior, rank 1 of 20", substring = true).performClick()
        val row = opened.single()
        assertEquals("warrior-fury", row.spec)
        assertEquals(
            BisSelection("warrior", "warrior-fury", BisRange.RAID_LIST, "horde"),
            BisSelection.forSpec(row.classSlug, row.spec, "horde"),
        )
    }
}
