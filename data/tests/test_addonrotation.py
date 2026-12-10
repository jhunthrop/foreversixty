"""pipeline.addonrotation: the spell icons and the spell ids the coach and raid cover name."""

import json
from pathlib import Path

from pipeline.addonrotation import (
    apl_cast_spell_ids,
    coach_persona_spell_ids,
    coach_spell_ids,
    compute_spell_icons,
    raid_cover_spell_ids,
    rank_siblings,
)

BUILD = "1.60.1.70374"


SPELLRANKS = {
    "build": BUILD,
    "classes": {
        "warrior": {
            "Battle Shout": [
                {"id": 6673, "level": 1, "rank": 1},
                {"id": 5242, "level": 12, "rank": 2},
                {"id": 25289, "level": 60, "rank": 7},
            ],
            "Bloodrage": [{"id": 2687, "level": 1, "rank": 0}],
            "Bloodthirst": [
                {"id": 23881, "level": 40, "rank": 1},
                {"id": 23894, "level": 60, "rank": 4},
            ],
            "Whirlwind": [{"id": 1680, "level": 36, "rank": 0}],
        }
    },
}


def _write_apl(curated_dir: Path, spec: str, priority_list: list[dict]) -> None:
    apl_dir = curated_dir / "apl"
    apl_dir.mkdir(parents=True, exist_ok=True)
    (apl_dir / f"{spec}.json").write_text(
        json.dumps({"spec": spec, "rotation": {"priorityList": priority_list}}),
        encoding="utf-8",
    )


def _cast(spell_id: int, rank: int | None = None, notes: str = "") -> dict:
    spell = {"spellId": spell_id} if rank is None else {"spellId": spell_id, "rank": rank}
    return {"notes": notes, "action": {"castSpell": {"spellId": spell}}}


#: Spell id -> known-good icon, each pinned against TWO independent primary sources
#: (player-review sweep 16, 2026-09-30): this build's own raw SpellMisc.csv ->
#: ManifestInterfaceData.csv join (re-fetched from wago.tools for both 1.60.1.70009 and
#: Classic Era 1.15.9.70003 -- identical on both) and Wowhead Classic's own rendered
#: icondb id. Heroic Strike (11567, rank 8) and Rend (11574, rank 7) look wrong at a glance
#: -- they carry Rogue Ambush's and Gouge's own icon files -- but that is a real,
#: longstanding Classic client quirk (both ranks' SpellMisc.SpellIconFileDataID rows have
#: carried those file ids since at least 1.12), not a pipeline bug. Multi-Shot (2643) is
#: the "looks right, still checked" control. A change to any of these values fails this
#: test until a person re-verifies it against the same two sources (tenet 8).
KNOWN_GOOD_SPELL_ICONS = {
    11574: "ability_gouge",
    11567: "ability_rogue_ambush",
    2643: "ability_upgrademoonglaive",
}


def test_known_spells_pin_to_their_verified_client_icon():
    """Regression pin for player-review sweep 15's "wrong icon" report, read off the
    active build's committed spellicons.json."""
    from pipeline.specs import active_build_dir

    icons = json.loads((active_build_dir() / "spellicons.json").read_text(encoding="utf-8"))
    for spell_id, expected_icon in KNOWN_GOOD_SPELL_ICONS.items():
        assert icons.get(str(spell_id)) == expected_icon, spell_id


def _write_coach_rules(curated_dir: Path, spec: str, rules: dict) -> None:
    coach_dir = curated_dir / "coach"
    coach_dir.mkdir(parents=True, exist_ok=True)
    (coach_dir / f"{spec}.json").write_text(json.dumps(rules), encoding="utf-8")


def test_coach_spell_ids_reads_every_rank_wherever_a_rule_file_holds_one(tmp_path):
    _write_coach_rules(
        tmp_path,
        "priest-holy",
        {
            "core": [{"family": "Greater Heal", "spell_ids": [2060, 10963, 10964, 10965]}],
            "auras": [{"name": "Inner Fire", "spell_ids": [588, 7128]}],
            "efficiency": {"downranks": [{"spell_id": 2054, "talent": False}]},
            "note": "a spell id in prose is not one: 9999",
        },
    )
    _write_coach_rules(
        tmp_path, "warrior-fury", {"core": [{"family": "Bloodrage", "spell_ids": [2687]}]}
    )
    (tmp_path / "coach" / "priest-holy.md").write_text("spell_ids: [1]", encoding="utf-8")
    assert coach_spell_ids(tmp_path) == {2060, 10963, 10964, 10965, 588, 7128, 2054, 2687}


def test_coach_spell_ids_is_empty_without_rule_files(tmp_path):
    assert coach_spell_ids(tmp_path) == set()


def test_compute_spell_icons_adds_the_coach_spells_no_rotation_line_names(tmp_path):
    _write_apl(tmp_path, "warrior-fury", [_cast(23894, rank=4, notes="Bloodthirst on cooldown.")])
    _write_coach_rules(
        tmp_path, "priest-holy", {"core": [{"family": "Greater Heal", "spell_ids": [2060, 10965]}]}
    )
    (tmp_path / BUILD).mkdir()
    (tmp_path / BUILD / "spellranks.json").write_text(json.dumps(SPELLRANKS), encoding="utf-8")
    icons = compute_spell_icons(tmp_path, BUILD, curated_dir=tmp_path)
    assert {2060, 10965} <= set(icons)
    assert 23894 in icons


def test_compute_spell_icons_adds_the_spec_form_spells(tmp_path):
    """Cat Form and Dire Bear Form draw Feral and Feral Bear (pipeline.specs), so their
    icons are written to spellicons.json beside the rotation spells."""
    import shutil

    _write_apl(tmp_path, "warrior-fury", [_cast(23894, rank=4, notes="Bloodthirst on cooldown.")])
    shutil.copy(Path("curated") / "specs.json", tmp_path / "specs.json")
    (tmp_path / BUILD).mkdir()
    (tmp_path / BUILD / "spellranks.json").write_text(json.dumps(SPELLRANKS), encoding="utf-8")
    icons = compute_spell_icons(tmp_path, BUILD, curated_dir=tmp_path)
    assert {768, 9634} <= set(icons)


def test_the_committed_coach_rule_files_name_the_reviews_spells():
    ids = coach_spell_ids(Path("curated"))
    for spell_id in (2687, 10952):  # Bloodrage; Inner Fire, top rank
        assert spell_id in ids


def test_coach_persona_spell_ids_reads_every_rank_of_a_named_family(tmp_path):
    (tmp_path / "coach").mkdir()
    (tmp_path / "coach" / "warrior-fury.md").write_text(
        "Bloodthirst on cooldown, and Bloodrage for rage. Not Whirlwinds, not battle shout.",
        encoding="utf-8",
    )
    assert coach_persona_spell_ids(tmp_path, SPELLRANKS) == {23881, 23894, 2687}


def test_the_committed_personas_name_the_heals_the_rank_finding_reads():
    spellranks = json.loads(Path("builds/1.60.1.70630/spellranks.json").read_text(encoding="utf-8"))
    ids = coach_persona_spell_ids(Path("curated"), spellranks)
    assert 10965 in ids  # Greater Heal, Rank 4


def test_apl_cast_spell_ids_reads_the_prepull_and_every_nested_cast():
    prepull = {"castSpell": {"spellId": {"spellId": 688}}}
    rotation = {
        "prepullActions": [{"action": prepull, "doAtValue": {"const": {"val": "-3s"}}}],
        "priorityList": [
            {"action": {"castSpell": {"spellId": {"spellId": 11661, "rank": 9}}}},
            {
                "action": {
                    "strictSequence": {"actions": [{"castSpell": {"spellId": {"spellId": 5019}}}]}
                }
            },
            {"action": {"autocastOtherCooldowns": {}}},
        ],
    }
    assert apl_cast_spell_ids(rotation) == {688, 11661, 5019}


def test_compute_spell_icons_covers_the_prepull_casts_no_rank_family_resolves(tmp_path):
    _write_apl(tmp_path, "warrior-fury", [_cast(23894, rank=4, notes="Bloodthirst on cooldown.")])
    apl_path = tmp_path / "apl" / "warrior-fury.json"
    apl = json.loads(apl_path.read_text(encoding="utf-8"))
    prepull = {"castSpell": {"spellId": {"spellId": 688}}}
    apl["rotation"]["prepullActions"] = [
        {"action": prepull, "doAtValue": {"const": {"val": "-3s"}}}
    ]
    apl_path.write_text(json.dumps(apl), encoding="utf-8")
    (tmp_path / BUILD).mkdir()
    (tmp_path / BUILD / "spellranks.json").write_text(json.dumps(SPELLRANKS), encoding="utf-8")
    icons = compute_spell_icons(tmp_path, BUILD, curated_dir=tmp_path)
    assert 688 in icons
    assert 23894 in icons


def test_rank_siblings_adds_every_rank_of_a_named_family() -> None:
    # Lesser Heal rank 2 is named, so rank 1 (2050) and rank 3 come with it; Smite is untouched.
    spellranks = {
        "classes": {
            "priest": {
                "Lesser Heal": [
                    {"id": 2050, "level": 1, "rank": 1},
                    {"id": 2052, "level": 4, "rank": 2},
                    {"id": 2053, "level": 10, "rank": 3},
                ],
                "Smite": [{"id": 585, "level": 1, "rank": 1}],
            }
        }
    }
    assert rank_siblings(spellranks, {2052}) == {2050, 2053}
    assert rank_siblings(spellranks, {9999}) == set()


def test_compute_spell_icons_lets_an_engine_id_take_another_rows_icon(tmp_path):
    (tmp_path / "extra-spell-icons.json").write_text(
        json.dumps({"spell_ids": [], "icon_rows": {"12867": 12162}}), encoding="utf-8"
    )
    build_dir = tmp_path / BUILD
    build_dir.mkdir(exist_ok=True)
    (build_dir / "spellranks.json").write_text(json.dumps({"classes": {}}), encoding="utf-8")
    assert 12867 in compute_spell_icons(tmp_path, BUILD, curated_dir=tmp_path)


# The engine reports Deep Wounds under one id per talent rank
# (sim/warrior/talents.go deepWoundsSpellIDs): 12834, 12849, 12867. Round 26
# platform: only rank 3 (12867) had an icon, so a leveling warrior with one or
# two points showed its bleed with none. 12834 is a client row (Deep Wounds,
# icon 132090, ability_backstab); 12849 is not and takes the bleed's (12162).
DEEP_WOUNDS_ENGINE_IDS = (12834, 12849, 12867)


def test_every_deep_wounds_rank_the_engine_reports_has_an_icon_source():
    extra = json.loads(
        (Path(__file__).resolve().parents[1] / "curated" / "extra-spell-icons.json").read_text(
            encoding="utf-8"
        )
    )
    sources = set(extra["spell_ids"]) | {int(k) for k in extra["icon_rows"]}
    assert [i for i in DEEP_WOUNDS_ENGINE_IDS if i not in sources] == []


def test_raid_cover_spell_ids_reads_rows_and_provider_spells(tmp_path):
    (tmp_path / "raid-cover.json").write_text(
        json.dumps(
            {
                "entries": [
                    {"spell_id": 10938, "providers": [{"class": "priest"}]},
                    {"spell_id": 20355, "providers": [{"class": "paladin", "spell": 20357}]},
                ]
            }
        ),
        encoding="utf-8",
    )
    assert raid_cover_spell_ids(tmp_path) == {10938, 20355, 20357}
    assert raid_cover_spell_ids(tmp_path / "missing") == set()


def test_compute_spell_icons_adds_the_raid_cover_spells(tmp_path):
    import shutil

    shutil.copy(Path("curated") / "raid-cover.json", tmp_path / "raid-cover.json")
    build_dir = tmp_path / BUILD
    build_dir.mkdir(exist_ok=True)
    (build_dir / "spellranks.json").write_text(json.dumps({"classes": {}}), encoding="utf-8")
    icons = compute_spell_icons(tmp_path, BUILD, curated_dir=tmp_path)
    assert raid_cover_spell_ids(Path("curated")) <= set(icons)


def test_every_engine_only_spell_id_has_an_icon_source():
    """Every id `engine-spell-names.json` names (an id the sim reports that no class
    spellbook or client row names) has an icon on the result page: already in the
    build's spellicons.json, or listed in extra-spell-icons.json (`spell_ids` for a
    client row, `icon_rows` for an id the client carries no row for). Round 26 left
    54 without one."""
    curated = Path(__file__).resolve().parents[1] / "curated"
    names = json.loads((curated / "engine-spell-names.json").read_text(encoding="utf-8"))
    extra = json.loads((curated / "extra-spell-icons.json").read_text(encoding="utf-8"))
    from pipeline.specs import active_build_dir

    published = json.loads((active_build_dir() / "spellicons.json").read_text(encoding="utf-8"))
    sources = (
        {int(k) for k in published} | set(extra["spell_ids"]) | {int(k) for k in extra["icon_rows"]}
    )
    assert sorted(int(k) for k in names["spells"] if int(k) not in sources) == []
