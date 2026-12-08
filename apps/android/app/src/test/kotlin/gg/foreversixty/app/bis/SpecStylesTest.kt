package gg.foreversixty.app.bis

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

/** Playstyles on the bundled catalogue (design/specs/2026-12-07-survival-playstyles.md 9.1, 9.5). */
class SpecStylesTest {
    private val catalog = BisTestData.catalog()

    @Test
    fun `survival carries melee by default and weave switched off`() {
        val survival = requireNotNull(catalog.spec("hunter-survival"))
        assertEquals(listOf("melee", "weave"), survival.styles.map { it.id })
        assertEquals("melee", survival.defaultStyle?.id)
        val weave = survival.styles[1]
        assertFalse(weave.enabled)
        assertFalse(weave.logChecked)
        assertEquals(60, weave.fromLevel)
        assertEquals(StyleDetect(tree = "marksmanship", treeIndex = 1, minPoints = 15), weave.detect)
    }

    @Test
    fun `only enabled styles at the level are offered, so a switched-off weave is never one`() {
        val survival = requireNotNull(catalog.spec("hunter-survival"))
        assertEquals(listOf("melee"), survival.stylesAt(60).map { it.id })
        assertEquals(listOf("melee"), survival.stylesAt(40).map { it.id })
    }

    @Test
    fun `a spec with one style has no styles and no control`() {
        val frost = requireNotNull(catalog.spec("mage-frost"))
        assertEquals(emptyList<SpecStyle>(), frost.styles)
        assertNull(frost.defaultStyle)
    }
}
