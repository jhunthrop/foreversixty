package gg.foreversixty.app.raids.logic

import gg.foreversixty.app.model.RaidView

/**
 * The role figures (round 3, row 1; the web comp grid and the Discord roster's rule): each role counts
 * the sign-ups answering Going, so short is the target less Going, and the Late answers stand beside
 * them by role as `1 late`. The signed figure stays Going plus Late. Home's plate, the Guild tab, the
 * raid page and the short role read this one model, so `Damage` always equals melee plus ranged.
 */
data class ComingCounts(
    val tanks: Int,
    val healers: Int,
    val melee: Int,
    val ranged: Int,
    val late: Roles = Roles.NONE,
) {
    val damage: Int get() = melee + ranged

    /** Late answers by role, from the raid's `late_groups` (the sign-ups' own Late rows when it is absent). */
    data class Roles(val tanks: Int, val healers: Int, val melee: Int, val ranged: Int) {
        val damage: Int get() = melee + ranged

        companion object {
            val NONE = Roles(0, 0, 0, 0)
        }
    }

    companion object {
        const val MELEE = "melee"
        const val RANGED = "ranged"

        fun of(raid: RaidView): ComingCounts {
            val going = roles(raid, SignupState.In)
            val late = raid.counts.lateGroups?.let { Roles(it.tanks, it.healers, it.melee, it.ranged) } ?: roles(raid, SignupState.Late)
            return ComingCounts(going.tanks, going.healers, going.melee, going.ranged, late)
        }

        private fun roles(raid: RaidView, state: SignupState): Roles {
            val groups = raid.signups.filter { SignupState.of(it.state) == state }.groupingBy { groupOf(it.role, it.group) }.eachCount()
            return Roles(groups[ShortRole.TANK] ?: 0, groups[ShortRole.HEALER] ?: 0, groups[MELEE] ?: 0, groups[RANGED] ?: 0)
        }

        /** Tank and healer by role; damage by its group, ranged when the server sends no melee group. */
        fun groupOf(role: String, group: String): String = when (role) {
            ShortRole.TANK, ShortRole.HEALER -> role
            else -> if (group == MELEE) MELEE else RANGED
        }
    }
}
