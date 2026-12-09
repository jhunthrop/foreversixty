package gg.foreversixty.app.testing

import java.time.Instant
import java.time.ZoneId

/**
 * The one app story every capture tells (persona gate round 2, MUST 1; the contract fixtures of e1095b994):
 * Gorvash, level 60 Fury Warrior and officer of Olympus XXVII (Horde), on Saturday 19 December at 2:48 pm
 * CST, Onyxia's Lair pulls at 7:00 pm. 24 of 40 signed (Going plus Late), 5 have not answered. Home,
 * Guild, Raid, Gear, Activity, the drawer, the lock notification and the widgets all read from here.
 */
object BoardDay {
    /** Sat 19 Dec 2026, 2:48 pm CST. */
    val NOW: Instant = Instant.parse("2026-12-19T20:48:00Z")
    val ZONE: ZoneId = ZoneId.of("America/Chicago")

    /** The pull, 7:00 pm CST, and invites at 6:45 pm. */
    val PULL: Instant = Instant.parse("2026-12-20T01:00:00Z")
    val INVITES: Instant = Instant.parse("2026-12-20T00:45:00Z")

    const val CHARACTER = "Gorvash"
    const val SPEC = "Fury"
    const val ROLE = "Damage"
    const val GUILD = "Olympus XXVII"

    /** The guild name as the widget API sends it. */
    const val GUILD_WIRE = "OLYMPUS XXVII"
    const val ITEM_LEVEL = 56

    const val SIZE = 40
    const val GOING = 23
    const val LATE = 1
    const val BENCH = 1
    const val MAYBE = 0
    const val CANT = 3
    const val NOT_ANSWERED = 5
    const val SIGNED = GOING + LATE

    const val TANKS = 3
    const val TANKS_WANT = 4
    const val HEALERS = 6
    const val HEALERS_WANT = 8
    const val DAMAGE = 14
    const val DAMAGE_WANT = 28

    /** The pull is 4 h 12 min away. */
    const val HOURS = 4
    const val MINUTES = 12
    const val TO_PULL = "4 h 12 min"

    /** `Sat 19 Dec, 7:00 pm CST`. */
    const val WHEN = "Sat 19 Dec, 7:00 pm CST"

    /** `As Gorvash, Damage`: Gorvash answered Going (the contract's viewer state `in`). */
    const val WHO = "As $CHARACTER, $ROLE"

    /** The sim DPS that Gear, Home and Activity all quote. */
    const val SIM_DPS = "1,004"

    /** The last addon sync, 2 h before now (character.home.gorvash.json synced 18:22Z). */
    const val SYNCED = "Synced 2 h ago from the addon"
}
