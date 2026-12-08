"""Write data/curated/apl/variants/hunter-survival.weave.json (light or heavy cadence).

usage: gen_weave.py <repo root> <light|heavy> [out path]
"""
import json
import pathlib
import sys

RANGED_SPOT = "11.67"  # core.MinRangedAttackDistance, 5 + 8 - 4/3
MELEE_SPOT = "5"  # core.MaxMeleeAttackDistance
WALK_IN = "1s"  # 6.67 yd at 7 yd/s is 0.95 s


def spell(spell_id, rank=None, tag=None):
    ref = {"spellId": spell_id}
    if rank is not None:
        ref["rank"] = rank
    if tag is not None:
        ref["tag"] = tag
    return ref


def cast(spell_id, rank=None, tag=None, condition=None, notes=None):
    action = {"castSpell": {"spellId": spell(spell_id, rank, tag)}}
    if condition is not None:
        action = {"condition": condition, **action}
    entry = {"action": action}
    if notes:
        entry = {"notes": notes, **entry}
    return entry


def since(kind):
    return {"autoTimeSinceLast": {"autoType": kind}}


def cmp(op, lhs, rhs):
    return {"cmp": {"op": op, "lhs": lhs, "rhs": rhs}}


def const(val):
    return {"const": {"val": val}}


def all_of(*vals):
    return {"and": {"vals": list(vals)}}


NO_KICK = {"not": {"val": {"spellIsKnown": {"spellId": {"spellId": 1317257, "rank": 1}}}}}
DISTANCE = {"distanceToTarget": {}}
IN_MELEE = cmp("OpLe", DISTANCE, const(MELEE_SPOT))
AT_RANGE = cmp("OpGe", DISTANCE, const(RANGED_SPOT))
SWUNG_SINCE_SHOT = cmp("OpLt", since("MainHand"), since("Ranged"))
SHOT_SINCE_SWING = cmp("OpLt", since("Ranged"), since("MainHand"))
SWING_READY_ON_ARRIVAL = cmp("OpLe", {"autoTimeToNext": {"autoType": "MainHand"}}, const(WALK_IN))
RAPTOR_READY_ON_ARRIVAL = cmp("OpLe", {"spellTimeToReady": {"spellId": spell(14266, 8)}}, const(WALK_IN))


def move(to, condition, notes):
    return {"notes": notes, "action": {"condition": condition, "move": {"rangeFromTarget": const(to)}}}


def rotation(cadence):
    step_in = [AT_RANGE, SHOT_SINCE_SWING, SWING_READY_ON_ARRIVAL]
    if cadence == "heavy":
        step_in_note = "Step in after every Auto Shot, as soon as your melee swing will be ready when you arrive."
    else:
        step_in.append(RAPTOR_READY_ON_ARRIVAL)
        step_in_note = (
            "Once your Auto Shot has gone off and Raptor Strike will be ready as you arrive, step in. "
            "In between, stay out and keep shooting: most weavers fire two or three Auto Shots per trip in."
        )
        if cadence != "rs":
            step_in.append(cmp("OpGe", since("MainHand"), const(cadence)))
    return {
        "type": "TypeAPL",
        "prepullActions": [
            {"action": {"castSpell": {"spellId": spell(14325, 4)}}, "doAtValue": const("-20s")},
            {"action": {"move": {"rangeFromTarget": const(RANGED_SPOT)}}, "doAtValue": const("-15s")},
            {"action": {"castSpell": {"spellId": spell(469145)}}, "doAtValue": const("-10s")},
        ],
        "priorityList": [
            {"action": {"autocastOtherCooldowns": {}}},
            cast(
                14325, 4,
                condition={"not": {"val": {"auraIsActive": {"auraId": spell(14325, 4), "sourceUnit": {"type": "CurrentTarget"}}}}},
                notes="Hunter's Mark whenever the target is unmarked: it feeds your shots, and Expose Prey needs it.",
            ),
            cast(14266, 8, tag=3, notes="In melee, Raptor Strike replaces the swing you stepped in for. It does not use the global cooldown."),
            cast(14271, 4, condition={"auraIsActive": {"auraId": spell(5302)}}, notes="Mongoose Bite if it is lit."),
            cast(
                1299332, 4,
                condition={"not": {"val": {"dotIsActive": {"spellId": spell(1299332, 4)}}}},
                notes="Lacerate when it is not ticking on the target.",
            ),
            cast(
                14268, 3,
                condition=all_of({"auraIsKnown": {"auraId": spell(10610)}}, NO_KICK),
                notes="Without Strider Kick, Wing Clip with Windfury Totem up: every hit is a Windfury chance.",
            ),
            cast(1317257, 1, condition=SWUNG_SINCE_SHOT, notes="Strider Kick on the way out if you have it and it is ready: its 30% speed gets you back to range sooner."),
            move(RANGED_SPOT, all_of(IN_MELEE, SWUNG_SINCE_SHOT), "Once you have swung, walk back out to just past the dead zone and shoot."),
            cast(13555, 8, condition={"not": {"val": {"dotIsActive": {"spellId": spell(13555, 8)}}}}, notes="At range: Serpent Sting when it is not on the target."),
            cast(
                20904, 6,
                condition={"not": {"val": {"spellIsKnown": {"spellId": spell(1317257, 1)}}}},
                notes="Without Strider Kick, the shared 8 second cooldown goes to Aimed Shot at range. Auto Shot keeps firing through the cast.",
            ),
            cast(2643, 0, condition=cmp("OpGe", {"numberTargets": {}}, const("2")), notes="Multi-Shot on two or more targets only."),
            cast(14287, 8, notes="Arcane Shot on cooldown."),
            move(MELEE_SPOT, all_of(*step_in), step_in_note),
        ],
    }


def main():
    root = pathlib.Path(sys.argv[1])
    cadence = sys.argv[2]
    out = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else root / "data/curated/apl/variants/hunter-survival.weave.json"
    doc = {
        "spec": "hunter-survival",
        "variant": "weave",
        "state": "written",
        "notes": NOTES,
        "rotation": rotation(cadence),
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(doc, indent=2) + "\n")


NOTES = (
    "Survival's second playstyle, the melee weave, beside the melee default (owner, 2026-12-07). "
    "The loop as 71309 weavers play it (design/reviews/2026-12-07-hunter-weaving/logs.md): Auto Shot at range, "
    "step in for one swing that Raptor Strike replaces, Mongoose Bite if lit, Lacerate and (with Windfury) Wing Clip in melee, "
    "Strider Kick on the way out (Aimed Shot at range on the shared cooldown for a build without the kick), then Serpent Sting and Arcane Shot at range, Multi-Shot on two or more targets. "
    "A melee swing restarts the Auto Shot timer in Forever. Rotation search (2026-12-07, raid preset, seeds 1 and 50001, "
    "10,000 iterations, design/reviews/2026-12-07-hunter-weave-sim): stepping in after every Auto Shot beats the logged "
    "light cadence (in only when Raptor Strike is ready and 8 s after the last swing) beyond error on both 0/20/31 builds, "
    "and Immolation Trap in melee costs the global before the walk out, so it is dropped and Lacerate added. "
    "Simmed with Arcanite Reaper, standing at 11.67 yd (Forever's ranged minimum in the sim's distance), "
    "with the logged human delay after each swing (engine WeaveReaction Logged, the 625 logged gaps). "
    "With that delay only the build without Strider Kick, Aimed Shot on the shared cooldown, edges pure melee, by less than 1%; "
    "the Strider Kick build falls behind melee, so melee stays the default and this is the build to weave with."
)

if __name__ == "__main__":
    main()
