package gg.foreversixty.app.testing

import gg.foreversixty.app.bis.BisRange
import gg.foreversixty.app.bis.BisTestData
import gg.foreversixty.app.bis.band
import gg.foreversixty.app.model.CharacterHome
import gg.foreversixty.app.model.RaidView
import gg.foreversixty.app.model.mainCharacter
import gg.foreversixty.app.raids.RaidFixture
import gg.foreversixty.app.raids.logic.ComingCounts
import gg.foreversixty.app.raids.logic.RaidFacts
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

/**
 * The one app story every capture tells (persona gate round 3, MUST 1), read from the shared contract
 * fixtures (docs/contracts/fixtures/app) the way iOS reads them: Gorvash (me.json), officer of OLYMPUS
 * XXVII, answered Going for Onyxia's Lair (guild.raid.officer.json) with his gear answer
 * (character.home.gorvash.json) and his list's set figure (cdn.bis.warrior-fury.json). Only the clock is
 * pinned here, as iOS pins it with `-FSNow`: Saturday 19 December, 2:48 pm CST.
 */
object BoardDay {
    /** Sat 19 Dec 2026, 2:48 pm CST: the capture clock. */
    val NOW: Instant = Instant.parse("2026-12-19T20:48:00Z")

    /** The officer's view of the raid, the one every board reads. */
    val raid: RaidView by lazy { RaidFixture.raid("guild.raid.officer") }

    /** Gorvash's upgrades answer. */
    val home: CharacterHome by lazy { RaidFixture.load(CharacterHome.serializer(), "character.home.gorvash") }

    private val me by lazy { BisTestData.me() }
    private val character by lazy { requireNotNull(me.mainCharacter) { "me.json has no main character" } }
    private val viewer by lazy { raid.viewer.characters.first { it.characterKey == character.key } }
    private val coming by lazy { ComingCounts.of(raid) }
    private val target by lazy { requireNotNull(raid.compTarget) { "guild.raid.officer.json has no comp_target" } }

    val ZONE: ZoneId by lazy { ZoneId.of(raid.guildTimezone) }

    /** The pull and the invites. */
    val PULL: Instant by lazy { RaidFacts(raid, NOW).startsAt }
    val INVITES: Instant by lazy { Instant.parse(requireNotNull(raid.inviteAt)) }

    val CHARACTER: String by lazy { character.name }
    val CLASS: String by lazy { requireNotNull(character.className) }
    val ITEM_LEVEL: Int by lazy { requireNotNull(character.itemLevel) }

    /** `Fury`: the spec the answer is for. */
    val SPEC: String by lazy { requireNotNull(viewer.specName) }

    /** The guild's name as the API sends it. */
    val GUILD: String by lazy { requireNotNull(character.guild).name }

    val SIZE: Int by lazy { requireNotNull(raid.size) }
    val GOING: Int by lazy { raid.counts.signedIn }
    val LATE: Int by lazy { raid.counts.late }
    val BENCH: Int by lazy { raid.counts.bench ?: 0 }
    val MAYBE: Int by lazy { raid.counts.maybe ?: 0 }
    val CANT: Int by lazy { raid.counts.signedOut ?: 0 }
    val NOT_ANSWERED: Int by lazy { raid.notSigned.size }
    val SIGNED: Int by lazy { GOING + LATE }

    /** Going plus Late by role, against the comp target. */
    val TANKS: Int by lazy { coming.tanks }
    val TANKS_WANT: Int by lazy { target.tanks }
    val HEALERS: Int by lazy { coming.healers }
    val HEALERS_WANT: Int by lazy { target.healers }
    val MELEE: Int by lazy { coming.melee }
    val MELEE_WANT: Int by lazy { target.melee }
    val RANGED: Int by lazy { coming.ranged }
    val RANGED_WANT: Int by lazy { target.ranged }

    private val toPull by lazy { Duration.between(NOW, PULL) }
    val HOURS: Int by lazy { toPull.toHours().toInt() }
    val MINUTES: Int by lazy { toPull.toMinutesPart() }
    val TO_PULL: String by lazy { "$HOURS h $MINUTES min" }

    /** `Sat 19 Dec, 7:00 pm CST`. */
    val WHEN: String by lazy {
        val at = PULL.atZone(ZONE)
        val time = DateTimeFormatter.ofPattern("h:mm a", Locale.US).format(at).lowercase(Locale.US)
        "${DateTimeFormatter.ofPattern("EEE d MMM", Locale.US).format(at)}, $time ${DateTimeFormatter.ofPattern("zzz", Locale.US).format(at)}"
    }

    /** `As Gorvash, Fury`: Gorvash answered Going (the contract's viewer state `in`). */
    val WHO: String by lazy { "As $CHARACTER, $SPEC" }

    /** The list's set figure that Gear, Home and Activity all quote (`894`). */
    val SIM_DPS: String by lazy {
        val band = requireNotNull(BisTestData.bis().band(BisRange.forLevel(character.level ?: BisRange.LAST_BAND), requireNotNull(character.faction)))
        "%,d".format(Locale.US, requireNotNull(band.setDps).roundToInt())
    }

    /** `Synced 2 h ago`: the answer's sync, before [NOW]. */
    val SYNCED: String by lazy { "Synced ${Duration.between(Instant.parse(requireNotNull(home.syncedAt)), NOW).toHours()} h ago" }
}
