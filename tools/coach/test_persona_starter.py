"""Tests for the starter persona generator."""

from __future__ import annotations

import builtins
import re
import sys
from pathlib import Path

import pytest

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))

import persona_starter as ps  # noqa: E402
from starter_text import number_words as ps_number_words  # noqa: E402

HEADS = ["## Who they are", "## What they know", "## Drills", "## Voice"]
MAX_DRILL_CHARS = 240


def run_starter(slug: str, tmp_path: Path) -> str:
    out = tmp_path / f"{slug}.md"
    ps.write_starter(slug, out)
    return out.read_text(encoding="utf-8")


def front_matter(text: str) -> dict:
    block = text.split("---\n")[1]
    fm: dict = {}
    key = ""
    for line in block.splitlines():
        if line.startswith("  - "):
            fm[key].append(line[4:])
        else:
            key, _, value = line.partition(":")
            fm[key] = [] if not value.strip() else value.strip()
    return fm


def strip_front_matter(text: str) -> str:
    return text.split("---\n", 2)[2]


def section(text: str, head: str) -> str:
    start = text.index(head) + len(head)
    rest = text[start:]
    nxt = re.search(r"^## ", rest, re.MULTILINE)
    return rest[: nxt.start()] if nxt else rest


def strip_section(text: str, head: str) -> str:
    return text.replace(head + section(text, head), "")


def strip_voice_rule_lines(text: str) -> str:
    return "\n".join(l for l in text.splitlines() if not l.startswith("- Never tell"))


def test_starter_has_four_sections_in_order(tmp_path: Path) -> None:
    out = run_starter("mage-frost", tmp_path)
    assert [l for l in out.splitlines() if l.startswith("## ")] == HEADS


def test_starter_front_matter(tmp_path: Path) -> None:
    fm = front_matter(run_starter("mage-frost", tmp_path))
    assert fm["status"] == "starter" and fm["reviewed"] == ps.REVIEWED == "wow-player, 2026-10-28" and fm["role"] == "dps"
    assert fm["sources"][0] == "data/curated/coach/mage-frost.md"
    assert not any(source.startswith("web/") for source in fm["sources"])


def test_starter_has_no_digits_outside_drills(tmp_path: Path) -> None:
    out = run_starter("mage-frost", tmp_path)
    assert not re.search(r"\d", strip_section(strip_front_matter(out), "## Drills"))


def test_healer_starter_never_says_heal_more_and_skips_idle(tmp_path: Path) -> None:
    out = run_starter("druid-restoration", tmp_path)
    assert "heal more" not in strip_voice_rule_lines(out).lower()
    assert "drill.idle:" not in out


def test_no_starter_names_rotation_adherence(tmp_path: Path) -> None:
    for slug in ("mage-frost", "warrior-arms", "druid-feral-bear"):
        out = run_starter(slug, tmp_path)
        assert "adherence" not in out.lower()
    assert "adherence" not in ps.ROLE_CODES["dps"] and "adherence" not in ps.ROLE_CODES["tank"]


def test_voice_section_is_the_shared_text(tmp_path: Path) -> None:
    out = run_starter("rogue-combat", tmp_path)
    assert section(out, "## Voice").strip() == (TOOLS / "voice.md").read_text().strip()


def test_every_starter_is_clean_and_matches_specs_role(tmp_path: Path) -> None:
    slugs = ps.write_all(tmp_path)
    assert len(slugs) == 25 and not ps.FULL_SPECS & set(slugs)
    for row in ps.load_json(ps.SPECS_PATH):
        if row["spec"] in ps.FULL_SPECS:
            continue
        text = (tmp_path / f"{row['spec']}.md").read_text()
        assert front_matter(text)["role"] == row["role"]
        assert "!" not in text
        assert not re.search(r"\d", strip_section(strip_front_matter(text), "## Drills"))
        for line in section(text, "## Drills").splitlines():
            assert len(line) - len("- drill.x: ") <= MAX_DRILL_CHARS, line
        assert len(re.findall(r"^- drill\.", text, re.MULTILINE)) == len(ps.ROLE_CODES[row["role"]])
        if row["role"] == "healer":
            assert "heal more" not in strip_voice_rule_lines(text).lower()


def test_generator_is_deterministic_and_committed_files_match(tmp_path: Path) -> None:
    ps.write_all(tmp_path)
    for slug in ps.spec_slugs():
        if slug in ps.FULL_SPECS:
            continue
        assert (tmp_path / f"{slug}.md").read_text() == (ps.COACH_DIR / f"{slug}.md").read_text(), slug


def test_full_spec_is_refused(tmp_path: Path) -> None:
    with pytest.raises(SystemExit):
        ps.write_starter("warrior-fury", tmp_path / "x.md")


def line_of(text: str, prefix: str) -> str:
    return next(l for l in text.splitlines() if l.startswith(f"- {prefix}"))


def know(slug: str, tmp_path: Path) -> str:
    return section(run_starter(slug, tmp_path), "## What they know")


def test_consumables_follow_the_spec_not_the_role(tmp_path: Path) -> None:
    # Round 25: the flask, potion and weapon enchant come from the spec's raid preset, as the food
    # does. Frost opens on a Major Spellblasting Potion, not the mana potion its resource suggested;
    # a rogue brings no wizard oil and drinks a Major Frenzy Potion. Agility users take Flask of Natural
    # Aggression since the presets added it.
    mage = know("mage-frost", tmp_path)
    assert "Flask of Supreme Power" in mage and "Brilliant Wizard Oil" in mage and "Major Spellblasting Potion" in mage
    assert "Mana Potion" not in mage
    assert "Mighty Rage" not in mage and "Grilled Squid" not in mage and "Sharpening" not in mage
    assert "Major Mana Potion" in know("mage-arcane", tmp_path)
    rogue = know("rogue-combat", tmp_path)
    assert "Wizard Oil" not in rogue and "Major Frenzy Potion" in rogue
    cat = know("druid-feral", tmp_path)
    assert "Elemental Sharpening Stone" in cat and "Major Frenzy Potion" in cat
    assert "Major Frenzy Potion" in know("hunter-survival", tmp_path)
    assert "Chromatic" not in know("paladin-protection", tmp_path)
    assert "Sharpening" in know("warrior-arms", tmp_path)


def test_consumables_name_the_level_they_arrive(tmp_path: Path) -> None:
    # Round 26 (WARRIOR-R26-7): the coach expects only the band's items, so a consumable first
    # carried at a later raid band is named with its level, in the paragraph and the drill.
    arms = run_starter("warrior-arms", tmp_path)
    assert "food (Smoked Desert Dumplings) from forty-five" in arms
    assert "a combat potion (Mighty Rage Potion) from forty-six" in arms
    drill = line_of(arms, "drill.preparation")
    assert "food from thirty-five" in drill and "a combat potion from forty-six" in drill


def test_food_is_the_published_presets_food(tmp_path: Path) -> None:
    # Round 9's raid foods (sim/request/raid-consumes.json, top band): casters and the
    # spell-power Protection paladin Baked Salmon, Strength users and the other tanks Smoked
    # Desert Dumplings, rogues and hunters Poached Sunscale Salmon, healers Sage's Tea.
    for slug, food in [
        ("mage-frost", "Baked Salmon"),
        ("warrior-arms", "Smoked Desert Dumplings"),
        ("paladin-protection", "Baked Salmon"),
        ("druid-feral-bear", "Smoked Desert Dumplings"),
        ("rogue-combat", "Poached Sunscale Salmon"),
        ("hunter-marksmanship", "Poached Sunscale Salmon"),
        ("priest-discipline", "Sage's Tea"),
    ]:
        text = know(slug, tmp_path)
        assert f"food ({food})" in text, (slug, food)
        assert "Tender Wolf Steak" not in text, slug


def test_resource_drill_matches_the_resource(tmp_path: Path) -> None:
    assert "cap" not in line_of(run_starter("mage-frost", tmp_path), "drill.resource")
    assert "cap" in line_of(run_starter("rogue-combat", tmp_path), "drill.resource")
    assert "mana" in line_of(run_starter("shaman-restoration", tmp_path), "drill.resource")


def test_findings_use_their_titles_not_ids(tmp_path: Path) -> None:
    mage = know("mage-frost", tmp_path)
    assert "- Core abilities under-used:" in mage and "core_casts" not in mage


def test_healer_core_casts_drill_is_true_for_every_healer(tmp_path: Path) -> None:
    text = line_of(run_starter("shaman-restoration", tmp_path), "drill.core_casts")
    assert "pair" not in text and "most expensive heal" not in text


def test_no_changelog_or_rotation_data_talk(tmp_path: Path) -> None:
    ps.write_all(tmp_path)
    banned = re.compile(
        r"this week|now the only|back in the rotation|tracked by slot|fires itself|preset|second Holy Light line|"
        r"share of the fight|raid-ready|new energy tool|new baseline|fraction of a percent",
        re.IGNORECASE,
    )
    for path in tmp_path.glob("*.md"):
        assert not banned.search(section(path.read_text(), "## What they know")), path.stem


def test_healer_resource_drill_is_true_for_every_healer(tmp_path: Path) -> None:
    for slug in ("paladin-holy", "shaman-restoration", "druid-restoration", "priest-discipline"):
        assert "over time" not in line_of(run_starter(slug, tmp_path), "drill.resource")


def test_no_tool_speak(tmp_path: Path) -> None:
    ps.write_all(tmp_path)
    for path in tmp_path.glob("*.md"):
        text = path.read_text()
        assert "curated rotation" not in text and "reserve floor" not in text, path.stem


def test_number_words() -> None:
    assert ps_number_words(35) == "thirty-five"
    assert ps_number_words(1400) == "one thousand four hundred"
    assert ps_number_words(60) == "sixty"


def test_overview_is_frozen_from_committed_persona(tmp_path: Path) -> None:
    committed = (ps.COACH_DIR / "mage-frost.md").read_text(encoding="utf-8")
    generated = run_starter("mage-frost", tmp_path)
    assert section(generated, "## Who they are").strip() == section(committed, "## Who they are").strip()
    assert ps.overview(ps.spec_row("mage-frost")) == section(committed, "## Who they are").strip()


def test_no_priority_paragraph(tmp_path: Path) -> None:
    for slug in ("mage-frost", "rogue-combat", "druid-restoration"):
        text = run_starter(slug, tmp_path)
        assert not any(line.startswith("**The priority, in words") for line in text.splitlines()), slug
    for path in ps.COACH_DIR.glob("*.md"):
        assert "The priority, in words" not in path.read_text(encoding="utf-8"), path.stem


def test_generator_reads_nothing_under_web(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    read: list[str] = []
    real_read_text = Path.read_text
    real_open = builtins.open

    def recording_read_text(self: Path, *args: object, **kwargs: object) -> str:
        read.append(str(self))
        return real_read_text(self, *args, **kwargs)

    def recording_open(file: object, *args: object, **kwargs: object) -> object:
        read.append(str(file))
        return real_open(file, *args, **kwargs)

    monkeypatch.setattr(Path, "read_text", recording_read_text)
    monkeypatch.setattr(builtins, "open", recording_open)
    ps.write_all(tmp_path)
    assert read, "the generator read no files"
    web = str(ps.REPO / "web")
    assert not [path for path in read if path.startswith(web) or "/web/" in path]
