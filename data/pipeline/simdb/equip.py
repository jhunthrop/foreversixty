"""What a spell grants its caster, for items and enchants alike.

Classic grants crit, hit, spell power, mp5 and defence through an on-equip
spell rather than through an ItemSparse column, which `data/README.md` records
as a gap in the planner's item data. Measured on build 1.60.1.69893:

* 285 of the 4,986 items simdb keeps carry an on-equip spell, and 18 of those
  grant a stat. Forever's re-itemised world states the rest in
  StatPercentEditor_<n>, which pipeline/normalize/item_curves.py resolves. The
  eighteen -- Mace of Unending Life's +140 attack power, Atiesh's +420, Rune of
  the Guard Captain's +42/+42 -- exist in no column at all.
* 1,995 of the 2,216 SpellItemEnchantment rows name an equip spell
  (`Effect_<n> == 3` puts its id in `EffectArg_<n>`), and 1,255 end up carrying
  stats through that spell (40 more carry only a weapon skill, which
  `pb.SimEnchant` cannot represent). The enchant table would be nearly empty
  without this module, which is now the main reason it exists.

Two client-shape facts, both verified:

* The amount is `pipeline.spelltext.effect_amount`, not a local expression.
  Classic Era states "Attack Power 24" as base 23 plus one die side; the 1.60
  client has no EffectDieSides and states 24 outright. One function owns that.
* The 1.60 ItemEffect has no ParentItemID: the item-to-effect link is the
  separate ItemXItemEffect table, which Classic Era 404s on. Both are accepted.

Conventions:

* `EffectMiscValue_0` is a school mask where the aura takes one: 1 physical,
  2 holy, 4 fire, 8 nature, 16 frost, 32 shadow, 64 arcane, 126 all magic.
* Aura 29 takes a stat index: 0 strength, 1 agility, 2 stamina, 3 intellect,
  4 spirit, -1 all five.
* Aura 30 takes a SkillLine id: 95 is Defense, the weapon lines are the
  engine's `weapon_skills`, professions grant nothing.

The kept items' equip spells use 31 distinct aura types on this build. Every
one is in STAT_AURAS or IGNORED_AURAS below; the rest of IGNORED_AURAS is
behaviour the engine hand-writes in `sim/common/item_effects.go` and
`enchant_effects.go`. An aura in neither raises -- a dropped stat is a wrong
sim and a guessed one is worse. A later build with a new aura fails loudly,
which is the new-build workflow the README describes.
"""

from __future__ import annotations

import re
from collections import defaultdict
from collections.abc import Container, Iterable
from dataclasses import dataclass, field

from pipeline.spelltext import effect_amount

TRIGGER_ON_EQUIP = "1"
APPLY_AURA = "6"

AURA_DAMAGE_DONE = 13
AURA_RESISTANCE = 22
#: Build 1.60.1.70425 (2026-10-16) moved the flat armour bonus off AURA_RESISTANCE:
#: 234 effects that read aura 22 with school mask 1 (physical, i.e. armour) in
#: 1.60.1.70374 -- every "Item +AC" enchant spell (15390 "Item +AC Leg R1", the
#: Armor +125 leg enchant), Devotion Aura, Inner Fire, the armour elixirs -- read
#: aura 674 there, still with school mask 1 and the same amounts. Forever's own
#: id for a flat armour modifier, read exactly as the physical branch of aura 22.
AURA_ARMOR = 674
AURA_MOD_STAT = 29
AURA_MOD_SKILL = 30
AURA_SPELL_CRIT_SCHOOL = 552
#: The three crit auras, one table each (Forever's own rows name them:
#: "Increased Critical 1 - Melee and Ranged" 1318954 is 52, "- Spell"
#: 1318956 is 57, "- All" 436239 is 290).
AURA_MELEE_CRIT = 52
AURA_SPELL_CRIT = 57
AURA_CRIT_ALL = 290
AURA_ATTACK_POWER = 99

SCHOOL_PHYSICAL = 1
SCHOOL_ALL_MAGIC = 126
#: The masks an all-spells crit aura states: none (0), every magic school
#: (126) or every school (127, Rallying Cry 355363).
ALL_SPELL_SCHOOLS = frozenset({0, SCHOOL_ALL_MAGIC, 127})

#: School mask bit -> school-specific spell power stat.
SCHOOL_POWER: dict[int, str] = {
    2: "holy_power",
    4: "fire_power",
    8: "nature_power",
    16: "frost_power",
    32: "shadow_power",
    64: "arcane_power",
}

#: School mask bit -> resistance stat. Bit 1 is armour and bit 2 is holy
#: resistance; armour is handled in the branch, holy resistance has no Stat.
SCHOOL_RESISTANCE: dict[int, str] = {
    4: "fire_res",
    8: "nature_res",
    16: "frost_res",
    32: "shadow_res",
    64: "arcane_res",
}

#: Aura 29's EffectMiscValue_0. -1 means all five.
MOD_STAT_BY_INDEX: dict[int, str] = {
    0: "strength",
    1: "agility",
    2: "stamina",
    3: "intellect",
    4: "spirit",
}
MOD_STAT_ALL = -1

DEFENSE_SKILL_LINE = 95

#: SkillLine id -> WeaponSkill enum name, or None for a line the sim ignores.
#: Staves, Polearms, Thrown and Feral Combat are included because Forever's
#: re-itemised world may start using them.
WEAPON_SKILL_BY_SKILL_LINE: dict[int, str | None] = {
    43: "WeaponSkillSwords",
    44: "WeaponSkillAxes",
    45: "WeaponSkillBows",
    46: "WeaponSkillGuns",
    54: "WeaponSkillMaces",
    55: "WeaponSkillTwoHandedSwords",
    136: "WeaponSkillStaves",
    160: "WeaponSkillTwoHandedMaces",
    162: "WeaponSkillUnarmed",
    172: "WeaponSkillTwoHandedAxes",
    173: "WeaponSkillDaggers",
    176: "WeaponSkillThrown",
    182: None,  # herbalism
    186: None,  # mining
    226: "WeaponSkillCrossbows",
    228: None,  # wands carry no weapon skill in the engine
    229: "WeaponSkillPolearms",
    356: None,  # fishing
    393: None,  # skinning
    473: "WeaponSkillFeralCombat",
    633: None,  # lockpicking
    # 1.60's own Feral Combat line, absent from SkillLine.csv: spell 1320726
    # "Increased Feral Combat" names it, and Wowhead Forever lists the same
    # item (Oilskin Leggings 9414) as +1 skillferalcombat.
    3014: "WeaponSkillFeralCombat",
}

#: EffectAura -> stat key, for the auras whose amount is a flat stat. The four
#: ids that read EffectMiscValue_0 (13, 22, 29, 30) have their own branches.
#: 274 is the 1.60 client's flat "Block Value NN"; 564 is the older tables'.
#: 240 is SPELL_AURA_MOD_EXPERTISE as a flat percentage, added for build
#: 1.60.1.71346: enchant 7875 "Animalistic Expertise" names spell 1213201
#: ("Your melee attacks have $s1% less chance to be Dodged or Parried.",
#: EffectBasePointsF 5), so 5 is 5% expertise. The engine reads the same aura
#: one to one (sim/core/client_sets.go clientAuraModExpertisePct 240,
#: ExpertiseRatingPerExpertiseChance 1), and simdb's `expertise` is
#: StatExpertise. Like every amount here it is a percentage, not the rating
#: points ItemSparse stat 37 states.
STAT_AURAS: dict[int, str] = {
    47: "parry",
    49: "dodge",
    51: "block",
    AURA_MELEE_CRIT: "melee_crit",
    54: "hit",
    55: "spell_hit",
    65: "spell_haste",
    85: "mp5",
    AURA_ATTACK_POWER: "attack_power",
    123: "spell_penetration",
    124: "ranged_attack_power",
    135: "healing",
    138: "melee_haste",
    240: "expertise",
    274: "block_value",
    AURA_SPELL_CRIT_SCHOOL: "spell_crit",
    AURA_SPELL_CRIT: "spell_crit",
    AURA_CRIT_ALL: "crit",
    564: "block_value",
}

#: Auras reviewed and known not to be stats: procs, immunities, spell-specific
#: modifiers, percentage modifiers, pet and shapeshift behaviour, and the
#: per-school hit and ranged haste values the engine models as pseudo-stats.
#: 232 was added for build 1.60.1.70009 once the hotfix cache is merged
#: (normalize-levels lane, 2026-09-29): item 2280 "Kam's Walking Stick"
#: carries spell 1292546 "Reduce Mechanic Duration - Snare/Root 10" as its
#: equip effect, which wowdev.wiki/TrinityCore's SpellAuraNames enum names
#: SPELL_AURA_MECHANIC_DURATION_MOD (value 232) and wowhead's Forever
#: corroboration (https://www.wowhead.com/forever/spell=1292546) states as
#: two "Mod Mechanic Duration % (Snared/Rooted)" effects -- a percentage
#: duration modifier, not a Stat.
#: Seven were added for build 1.60.1.69893 and each is named after its evidence:
#: 155 water breathing, 272 percentage block ("Shield Specialization"), 319
#: percentage melee speed ("Rapid Fire"), 342 percentage haste ("Gyroscopic
#: Acceleration"), 470 a food effect ("Wastewanderer Rations"), 598 a
#: percentage stat conversion ("Careful Aim"). Two were added for build
#: 1.60.1.70009: 436 is spell 413839 "Kajaric Icon" (a shaman totem relic,
#: class_id 4 subclass_id 9, item 206387), which carries it as "Mod
#: Environmental Damage Taken %" per wowhead's Forever corroboration
#: (https://www.wowhead.com/forever/spell=413839) -- fall/lava/drowning damage
#: reduction has no Stat the sim tracks. 80 is spell 1248751 "Increased
#: Spirit", which wowhead's Forever corroboration
#: (https://www.wowhead.com/forever/spell=1248751) states as "Mod Stat %
#: (Spirit)" -- a percentage stat modifier like 69 and 598 above, not the
#: flat amount aura 29 (MOD_STAT) reads. 168 is spell 1302545 "Increased
#: Damage Undead 01", which wowhead's Forever corroboration
#: (https://www.wowhead.com/forever/spell=1302545) states as "Mod All Damage
#: Done Against Creature - %" (EffectMiscValue_0 32 is the undead creature
#: type bit) -- a percentage, creature-type-conditional damage modifier, not a
#: Stat. 142 and 466 are spell 1270490 "Thicker Hide"'s two effects: wowhead's
#: Forever corroboration (https://www.wowhead.com/forever/spell=1270490)
#: states them as "Mod Base Resistance - % (Physical)" and "Mod Armor Bonus
#: %" -- percentage modifiers of resistance/armor, not the flat amount aura 22
#: (AURA_RESISTANCE) reads. One was added for build 1.60.1.70245: 137 is the
#: aura spell 1248751 "Increased Spirit" ("Increases Spirit by $s1%", item
#: 213827) carries in that build's SpellEffect (80 in 1.60.1.70009's) -- the
#: SpellAuraNames enum's SPELL_AURA_MOD_TOTAL_STAT_PERCENTAGE, a percentage
#: stat modifier like 69, 80 and 598 above, not a flat amount. Every aura this
#: build puts on a kept item's or an enchant's equip spell is in this set or
#: in STAT_AURAS.
#: Eleven were added for build 1.60.1.70790 once the full hotfix push brought
#: new ItemXItemEffect links, each read off wowhead Forever's tooltip for the
#: spell: 32 mounted speed (1314065 "Mount Speed"), 45 minimap detection (4152
#: "Detect Elven Gems"), 61 and 153 melee range (1306686 "Greathelm of the
#: Colossus", +1 yd), 72 percentage mana cost (1306650 "Efficiency - Mana 01"),
#: 84 health regen in Swamp areas only (1306672 "Sporebloom"), 113 flat ranged
#: damage taken (1306759 "Skywarden Pedant"), 120 untrackable (1301707
#: "Briarwood Reed"), 183 crit against targets below 25% health (1306900, a
#: conditional modifier like 168), 245 dispel-type duration (1294777 poison,
#: 1306607 disease, like 232) and 557 percentage ranged attack speed (the
#: quivers' 14824 to 14828 "Haste", which the engine models itself, like 140).
#: 172 is mounted speed too (MOD_MOUNTED_SPEED_NOT_STACK): the push Raidbots'
#: 70959 cache carries moves 1314065 "Mount Speed" from aura 32 to 172.
IGNORED_AURAS = frozenset(
    {
        32,
        45,
        61,
        72,
        84,
        113,
        120,
        153,
        183,
        245,
        557,
        3,
        4,
        8,
        10,
        14,
        15,
        17,
        19,
        23,
        31,
        33,
        34,
        35,
        42,
        43,
        56,
        58,
        59,
        64,
        69,
        77,
        79,
        80,
        82,
        87,
        89,
        98,
        102,
        107,
        108,
        109,
        112,
        117,
        122,
        129,
        130,
        131,
        134,
        137,
        139,
        140,
        142,
        144,
        154,
        155,
        161,
        168,
        172,
        180,
        187,
        194,
        197,
        213,
        226,
        232,
        234,
        262,
        272,
        275,
        319,
        328,
        332,
        342,
        395,
        436,
        466,
        470,
        561,
        576,
        593,
        598,
        601,
        608,
    }
)

#: Auras that DO state a stat, but in a unit this module does not convert yet,
#: so they add nothing here (a known gap, not a reviewed non-stat). 189 is
#: MOD_RATING: a combat-rating amount by rating mask (16 block: 1308769
#: "Talusguard", 5 rating "1.0% block"; 1792 melee/ranged/spell crit: 1308816
#: "Stillwater Striders", 14 rating "1.0% crit"), while every STAT_AURAS amount
#: is already a percentage; converting it needs simdb's rating factors
#: (`pipeline.simdb.ratings`). 24 is PERIODIC_ENERGIZE (17328 "Aura of
#: Penitence", 3 mana a second), mana regeneration on a tick rather than mp5.
UNCONVERTED_STAT_AURAS = frozenset({24, 189})

#: Every aura `spell_bonus` accepts without raising.
_CLASSIFIED_AURAS = frozenset(STAT_AURAS) | IGNORED_AURAS | UNCONVERTED_STAT_AURAS

_BY_MISC_VALUE = frozenset(
    {AURA_DAMAGE_DONE, AURA_RESISTANCE, AURA_ARMOR, AURA_MOD_STAT, AURA_MOD_SKILL}
)


class EquipEffectError(ValueError):
    """A spell effect this module will not guess at."""


@dataclass(frozen=True)
class SpellBonus:
    """What one or more spells add to the unit that carries them."""

    stats: dict[str, float] = field(default_factory=dict)
    weapon_skills: dict[str, float] = field(default_factory=dict)
    bonus_physical_damage: float = 0.0

    def is_empty(self) -> bool:
        return not self.stats and not self.weapon_skills and not self.bonus_physical_damage


def index_spell_effects(spell_effect_rows: list[dict[str, str]]) -> dict[int, list[dict[str, str]]]:
    """Group SpellEffect rows by spell id, dropping non-default difficulties."""
    grouped: dict[int, list[dict[str, str]]] = defaultdict(list)
    for row in spell_effect_rows:
        if row.get("DifficultyID", "0") not in ("0", ""):
            continue
        grouped[int(row["SpellID"])].append(row)
    return grouped


def item_effect_spells(
    item_effect_rows: list[dict[str, str]],
    item_x_item_effect_rows: list[dict[str, str]],
    item_ids: Container[int],
    trigger_types: Container[str] | None = frozenset({TRIGGER_ON_EQUIP}),
) -> dict[int, list[int]]:
    """Item id -> the spell ids its item effects cast, on either schema.

    Classic Era's ItemEffect names its item in ParentItemID. The 1.60 client
    dropped that column and links through ItemXItemEffect (ID, ItemEffectID,
    ItemID) instead, which Era in turn 404s on. Choosing per row means one
    reader works on both and neither build needs a flag.

    `trigger_types` keeps only rows whose TriggerType is in it; the default,
    on-equip only, is what `equip_bonuses` needs -- only an on-equip spell is
    a stat the wearer carries. `build_consumables` passes `None` to keep
    every trigger type: a potion's spell is on-use (TriggerType 2), and every
    trigger type is consumable behaviour the engine needs to know about.
    """
    spells: dict[int, list[int]] = defaultdict(list)
    by_effect_id: dict[int, dict[str, str]] = {}
    for row in item_effect_rows:
        if "ParentItemID" in row:
            if trigger_types is not None and row.get("TriggerType") not in trigger_types:
                continue
            item_id = int(row["ParentItemID"])
            if item_id in item_ids:
                spells[item_id].append(int(row["SpellID"]))
        else:
            by_effect_id[int(row["ID"])] = row
    for link in item_x_item_effect_rows:
        item_id = int(link["ItemID"])
        if item_id not in item_ids:
            continue
        effect = by_effect_id.get(int(link["ItemEffectID"]))
        if effect is None:
            continue
        if trigger_types is not None and effect.get("TriggerType") not in trigger_types:
            continue
        spells[item_id].append(int(effect["SpellID"]))
    return dict(spells)


def _bits(mask: int) -> list[int]:
    return [1 << shift for shift in range(8) if mask & (1 << shift)]


def _add(target: dict[str, float], key: str, amount: float) -> None:
    target[key] = target.get(key, 0.0) + amount


#: The spell-school key of each stat Forever unifies -> the unified key. One
#: spell stating both (client 1.60.1.70707's "Increased Hit Chance 01", 15464:
#: aura 54 hit 1 and aura 55 spell hit 1) grants the unified stat once;
#: `pipeline.simdb.statmap` folds both keys into one engine `Stat`, so summing
#: them would double it.
UNIFIED_SCHOOL_KEYS: dict[str, str] = {"spell_hit": "hit"}

#: The two one-table crit keys. A spell stating both (Forever's Might of the
#: Scourge 1220743: aura 52 1 and aura 57 1) grants their shared part as
#: every-table crit.
CRIT_TABLE_KEYS = ("melee_crit", "spell_crit")


#: Forever's environment riders state their condition in the client's own text:
#: "In a Forest or Grassland area, Attack Power increased by an additional $w1."
#: (Rune of the Guard Captain's 1287704), "In a Snowy area, ...", and once
#: without the word ("In a Forest or Grassland, ...", 1318003). The terrains are
#: the 1.60.1.70707 client's own. The published numbers fight in no such area,
#: the same rule as the type-neutral target's slaying gear, so these are not
#: on-equip stats.
AREA_TERRAINS = (
    "Forest",
    "Grassland",
    "Desert",
    "Wasteland",
    "Swamp",
    "Mountainous",
    "Snowy",
    "Haunted",
    "Cavernous",
    "Underground",
)
AREA_CONDITION = re.compile(r"^In an? (?:" + "|".join(AREA_TERRAINS) + r")\b")


def area_conditional_spells(spell_rows: Iterable[dict[str, str]]) -> set[int]:
    """The ids of spells whose client text gates them on the area (Spell.csv)."""
    return {
        int(row["ID"])
        for row in spell_rows
        if AREA_CONDITION.match(row.get("AuraDescription_lang") or "")
        or AREA_CONDITION.match(row.get("Description_lang") or "")
    }


#: SpellShapeshift's form bits for Cat (form 1), Bear (5) and Dire Bear (8): a
#: form's bit is 1 << (form - 1). "Attack Power - Feral" spells (26153 on Mace
#: of Unending Life, 460339 on the rank-18 PvP polearms) carry ShapeshiftMask
#: 145, "+$s1 Attack Power in Cat, Bear, and Dire Bear forms only."
FERAL_FORM_MASK = (1 << 0) | (1 << 4) | (1 << 7)

#: The key a feral-form spell's aura 99 amount is read as: the engine's
#: FeralAttackPower, which only Cat and Bear form turn into attack power.
FERAL_ATTACK_POWER_KEY = "feral_attack_power"


def feral_form_spells(shapeshift_rows: Iterable[dict[str, str]]) -> set[int]:
    """The ids of spells the client gates on the druid's feral forms alone
    (SpellShapeshift.csv): a non-zero first mask inside FERAL_FORM_MASK and no
    second mask."""
    out: set[int] = set()
    for row in shapeshift_rows:
        mask = int(row["ShapeshiftMask_0"])
        if mask > 0 and not mask & ~FERAL_FORM_MASK and int(row["ShapeshiftMask_1"]) == 0:
            out.add(int(row["SpellID"]))
    return out


def _unify_school_keys(spell_stats: dict[str, float]) -> dict[str, float]:
    """One spell's stats with each unified pair collapsed to its larger amount,
    and its generic attack power stated once (`_generic_attack_power`)."""
    out = dict(spell_stats)
    for school_key, unified_key in UNIFIED_SCHOOL_KEYS.items():
        if school_key in out and unified_key in out:
            out[unified_key] = max(out[unified_key], out.pop(school_key))
    return _generic_attack_power(_shared_crit(out))


def _shared_crit(spell_stats: dict[str, float]) -> dict[str, float]:
    """One spell's melee and spell crit with their shared part as `crit`."""
    melee_key, spell_key = CRIT_TABLE_KEYS
    shared = min(spell_stats.get(melee_key, 0.0), spell_stats.get(spell_key, 0.0))
    if shared <= 0:
        return spell_stats
    out = dict(spell_stats)
    out["crit"] = out.get("crit", 0.0) + shared
    for key in CRIT_TABLE_KEYS:
        rest = out.pop(key) - shared
        if rest:
            out[key] = rest
    return out


def _generic_attack_power(spell_stats: dict[str, float]) -> dict[str, float]:
    """The client states "+N Attack Power" as one spell with aura 99 N and
    aura 124 N (14027 "Attack Power 24"; Forever's 1318000 on Rune of the
    Guard Captain). `statmap.stat_array` already mirrors attack_power into
    ranged attack power, so the 124 amount the 99 amount covers is that
    mirror, and only an excess is a ranged-only bonus. Sim audit round 6:
    without this the rune carried 84 ranged attack power for its 42."""
    melee = spell_stats.get("attack_power", 0.0)
    ranged = spell_stats.get("ranged_attack_power", 0.0)
    if melee <= 0 or ranged <= 0:
        return spell_stats
    out = dict(spell_stats)
    excess = ranged - min(melee, ranged)
    if excess:
        out["ranged_attack_power"] = excess
    else:
        del out["ranged_attack_power"]
    return out


def spell_bonus(
    spell_ids: Iterable[int],
    effects_by_spell: dict[int, list[dict[str, str]]],
    feral_form_only: Container[int] = frozenset(),
) -> SpellBonus:
    """Everything the given spells grant, summed across spells; within one
    spell, a melee/spell pair of a unified stat counts once
    (`UNIFIED_SCHOOL_KEYS`). A spell in `feral_form_only`
    (`feral_form_spells`) grants its attack power as feral attack power."""
    stats: dict[str, float] = {}
    skills: dict[str, float] = {}
    physical = 0.0
    for spell_id in spell_ids:
        spell_stats: dict[str, float] = {}
        for row in effects_by_spell.get(spell_id, []):
            if row["Effect"] != APPLY_AURA:
                continue
            aura = int(row["EffectAura"])
            if aura not in _CLASSIFIED_AURAS and aura not in _BY_MISC_VALUE:
                raise EquipEffectError(
                    f"spell {spell_id} applies unclassified aura {aura}; classify it in "
                    f"STAT_AURAS, IGNORED_AURAS or UNCONVERTED_STAT_AURAS in "
                    f"pipeline/simdb/equip.py"
                )
            amount = float(effect_amount(row))
            misc = int(row["EffectMiscValue_0"])
            if aura == AURA_DAMAGE_DONE:
                if misc == SCHOOL_ALL_MAGIC:
                    _add(spell_stats, "spell_power", amount)
                    continue
                for bit in _bits(misc):
                    if bit == SCHOOL_PHYSICAL:
                        physical += amount
                    elif bit in SCHOOL_POWER:
                        _add(spell_stats, SCHOOL_POWER[bit], amount)
            elif aura in (AURA_RESISTANCE, AURA_ARMOR):
                for bit in _bits(misc):
                    if bit == SCHOOL_PHYSICAL:
                        _add(spell_stats, "armor", amount)
                    elif bit in SCHOOL_RESISTANCE:
                        _add(spell_stats, SCHOOL_RESISTANCE[bit], amount)
            elif aura == AURA_MOD_STAT:
                if misc == MOD_STAT_ALL:
                    for key in MOD_STAT_BY_INDEX.values():
                        _add(spell_stats, key, amount)
                elif misc in MOD_STAT_BY_INDEX:
                    _add(spell_stats, MOD_STAT_BY_INDEX[misc], amount)
            elif aura == AURA_MOD_SKILL:
                if misc == DEFENSE_SKILL_LINE:
                    _add(spell_stats, "defense", amount)
                elif misc in WEAPON_SKILL_BY_SKILL_LINE:
                    name = WEAPON_SKILL_BY_SKILL_LINE[misc]
                    if name is not None:
                        _add(skills, name, amount)
                else:
                    raise EquipEffectError(
                        f"spell {spell_id} modifies unknown skill line {misc}; add it to "
                        f"WEAPON_SKILL_BY_SKILL_LINE in pipeline/simdb/equip.py"
                    )
            elif aura in STAT_AURAS and amount:
                if (
                    aura in (AURA_SPELL_CRIT_SCHOOL, AURA_SPELL_CRIT)
                    and misc not in ALL_SPELL_SCHOOLS
                ):
                    # Per-school spell crit has no Stat; the engine models it as
                    # an item effect.
                    continue
                key = STAT_AURAS[aura]
                if aura == AURA_ATTACK_POWER and spell_id in feral_form_only:
                    key = FERAL_ATTACK_POWER_KEY
                _add(spell_stats, key, amount)
        spell_stats = _unify_school_keys(spell_stats)
        for key, amount in spell_stats.items():
            _add(stats, key, amount)
    return SpellBonus(
        stats={key: value for key, value in stats.items() if value},
        weapon_skills={key: value for key, value in skills.items() if value},
        bonus_physical_damage=physical,
    )


#: Every crit stat key an on-equip spell can state.
CRIT_KEYS = frozenset({"crit", *CRIT_TABLE_KEYS})
#: The crit auras, each to the table it reads.
CRIT_AURAS = (AURA_MELEE_CRIT, AURA_SPELL_CRIT, AURA_CRIT_ALL, AURA_SPELL_CRIT_SCHOOL)


#: The auras `item_client_stats` reads: the flat stats, the crit tables, and
#: the four that read EffectMiscValue_0. Any other aura on a classic-db item's
#: link (a proc, a creature-type bonus) is skipped, never classified.
CLIENT_LINK_AURAS = frozenset(
    {*STAT_AURAS, *CRIT_AURAS, AURA_DAMAGE_DONE, AURA_RESISTANCE, AURA_MOD_STAT, AURA_MOD_SKILL}
)
#: Stat keys that replace each other as one: a client that states any crit
#: (or any hit) replaces every crit (or hit) key Era's row states.
LINKED_KEY_GROUPS: tuple[frozenset[str], ...] = (CRIT_KEYS, frozenset({"hit", "spell_hit"}))
#: What a ranged-weapon-only spell leaves to the engine (its scoped attacks).
RANGED_BOUND_KEYS = frozenset({"hit", "spell_hit", *CRIT_KEYS})


@dataclass(frozen=True)
class ClientEquipStats:
    """What an item's client links state: `stats` to add, and `stated`, every
    key they speak to, including the ranged-weapon-only hit and crit the
    engine applies and `stats` therefore leaves out."""

    stats: dict[str, float]
    stated: frozenset[str]

    def replaced(self, key: str) -> bool:
        """Whether the client's links replace Era's `key`."""
        group = next((g for g in LINKED_KEY_GROUPS if key in g), frozenset({key}))
        return bool(group & self.stated)


def item_client_stats(
    item_effect_rows: list[dict[str, str]],
    item_x_item_effect_rows: list[dict[str, str]],
    effects_by_spell: dict[int, list[dict[str, str]]],
    item_ids: Container[int],
    ranged_weapon_spells: Container[int] = frozenset(),
) -> dict[int, ClientEquipStats]:
    """Item id -> what its on-equip client links state, for the items whose
    links state any stat (`CLIENT_LINK_AURAS`). A spell the client restricts
    to ranged weapons (`ranged_weapon_spells`) states its hit and crit for
    the engine to apply to ranged attacks, so they are stated but not
    added."""
    out: dict[int, ClientEquipStats] = {}
    for item_id, spell_ids in item_effect_spells(
        item_effect_rows, item_x_item_effect_rows, item_ids
    ).items():
        rows = {
            spell: [
                row
                for row in effects_by_spell.get(spell, [])
                if row["Effect"] == APPLY_AURA and int(row["EffectAura"]) in CLIENT_LINK_AURAS
            ]
            for spell in spell_ids
        }
        free = spell_bonus([s for s in spell_ids if s not in ranged_weapon_spells], rows).stats
        bound = spell_bonus([s for s in spell_ids if s in ranged_weapon_spells], rows).stats
        stats = {**free, **{k: v for k, v in bound.items() if k not in RANGED_BOUND_KEYS}}
        stated = frozenset(free) | frozenset(bound)
        if stated:
            out[item_id] = ClientEquipStats(stats=stats, stated=stated)
    return out


def equip_bonuses(
    item_effect_rows: list[dict[str, str]],
    item_x_item_effect_rows: list[dict[str, str]],
    effects_by_spell: dict[int, list[dict[str, str]]],
    item_ids: Container[int],
    area_conditional: Container[int] = frozenset(),
    feral_form_only: Container[int] = frozenset(),
) -> dict[int, SpellBonus]:
    """Item id -> what its on-equip spells grant, for the items the caller kept.

    `item_ids` is not an optimisation: the caller has already dropped the
    gamemaster, test and monster rows, and those carry auras nobody has
    reviewed. Checking them would fail the run over data that is never shipped.
    A spell in `area_conditional` (`area_conditional_spells`) is left out; a
    spell in `feral_form_only` (`feral_form_spells`) is feral attack power.
    """
    bonuses: dict[int, SpellBonus] = {}
    for item_id, spell_ids in item_effect_spells(
        item_effect_rows, item_x_item_effect_rows, item_ids
    ).items():
        unconditional = [spell for spell in spell_ids if spell not in area_conditional]
        bonus = spell_bonus(unconditional, effects_by_spell, feral_form_only)
        if not bonus.is_empty():
            bonuses[item_id] = bonus
    return bonuses
