"""Playstyles in the addon's data (design/specs/2026-12-07-survival-playstyles.md 4.7, 9.5).

The default style keeps the bare spec key; every other style is keyed `<spec>:<style>` and
exists in Data.lua only while that style is enabled in curated/specs.json and its data does.
"""

from pathlib import Path

from pipeline.addonlua import render_lua
from pipeline.addonstyles import (
    StyleGate,
    addon_spec_styles,
    apl_specs,
    gate_keys,
    load_style_gate,
    split_styled_bands,
    style_apl_stems,
    style_key,
)
from pipeline.models import AddonData

CURATED = Path("curated")
SURVIVAL = "hunter-survival"
WEAVE_ON = StyleGate(defaults={SURVIVAL: "melee"}, extras={SURVIVAL: ("weave",)})
WEAVE_OFF = StyleGate(defaults={SURVIVAL: "melee"}, extras={})


def _band(level: int, style: str | None = None) -> dict:
    band = {"band": level, "faction": "alliance", "slots": []}
    return band if style is None else {**band, "style": style}


def test_the_style_key_is_the_spec_then_the_style():
    assert style_key(SURVIVAL, "weave") == "hunter-survival:weave"


def test_the_curated_gate_keeps_weave_switched_off():
    gate = load_style_gate(CURATED)
    assert gate.defaults[SURVIVAL] == "melee"
    assert gate.extras.get(SURVIVAL, ()) == ()
    assert gate.enabled_keys() == []


def test_a_weave_band_never_leaks_into_the_default_list():
    payload = {"bands": [_band(50), _band(60), _band(60, "weave"), _band(60, "melee")]}
    split = split_styled_bands(SURVIVAL, payload, WEAVE_OFF)
    assert list(split) == [SURVIVAL]
    assert [(b["band"], b.get("style")) for b in split[SURVIVAL]["bands"]] == [
        (50, None),
        (60, None),
        (60, "melee"),
    ]


def test_an_enabled_style_gets_its_own_key_with_only_its_bands():
    payload = {"bands": [_band(60), _band(60, "weave")], "presets": {"raid": {}}}
    split = split_styled_bands(SURVIVAL, payload, WEAVE_ON)
    assert list(split) == [SURVIVAL, "hunter-survival:weave"]
    assert [b.get("style") for b in split["hunter-survival:weave"]["bands"]] == ["weave"]
    assert split["hunter-survival:weave"]["presets"] == {"raid": {}}


def test_an_enabled_style_with_no_band_gets_no_key():
    split = split_styled_bands(SURVIVAL, {"bands": [_band(60)]}, WEAVE_ON)
    assert list(split) == [SURVIVAL]


def test_a_style_apl_lives_under_variants_and_is_not_a_spec_of_its_own(tmp_path: Path):
    (tmp_path / "variants").mkdir()
    for name in ("hunter-survival.json", "variants/hunter-survival.weave.json", "mage-frost.json"):
        (tmp_path / name).write_text("{}")
    assert apl_specs(tmp_path) == ["hunter-survival", "mage-frost"]
    assert style_apl_stems(tmp_path, WEAVE_OFF) == {}
    assert style_apl_stems(tmp_path, WEAVE_ON) == {
        "hunter-survival:weave": ("hunter-survival", "variants/hunter-survival.weave")
    }


def test_a_style_apl_beside_the_spec_apl_is_not_read(tmp_path: Path):
    (tmp_path / "hunter-survival.weave.json").write_text("{}")
    assert style_apl_stems(tmp_path, WEAVE_ON) == {}


def test_an_enabled_style_with_no_apl_gets_no_rotation(tmp_path: Path):
    (tmp_path / "hunter-survival.json").write_text("{}")
    assert style_apl_stems(tmp_path, WEAVE_ON) == {}


def test_gate_keys_drops_a_disabled_styles_entries():
    table = {SURVIVAL: 1, "hunter-survival:weave": 2, "mage-frost": 3}
    assert gate_keys(table, WEAVE_OFF) == {SURVIVAL: 1, "mage-frost": 3}
    assert gate_keys(table, WEAVE_ON) == table


def test_data_lua_carries_each_specs_styles_with_a_one_based_tab():
    data = AddonData(
        build="x",
        classes={},
        weights={},
        spec_styles={
            SURVIVAL: [
                {
                    "id": "melee",
                    "label": "Melee",
                    "default": True,
                    "fromLevel": 1,
                    "logChecked": True,
                    "enabled": True,
                },
                {
                    "id": "weave",
                    "label": "Weave",
                    "default": False,
                    "fromLevel": 60,
                    "logChecked": False,
                    "enabled": False,
                    "detect": {
                        "tree": "marksmanship",
                        "treeIndex": 1,
                        "ownTreeIndex": 2,
                        "minPoints": 15,
                    },
                },
            ]
        },
    )
    lua = render_lua(data)
    assert '\tspecStyles = {\n\t\t["hunter-survival"] = {\n' in lua
    assert (
        '\t\t\t{ id = "melee", label = "Melee", default = true, fromLevel = 1, '
        "logChecked = true, enabled = true },"
    ) in lua
    assert (
        '\t\t\t{ id = "weave", label = "Weave", default = false, fromLevel = 60, '
        "logChecked = false, enabled = false, detect = { tab = 2, ownTab = 3, minPoints = 15 } },"
    ) in lua


def test_the_addon_reads_survivals_styles_off_the_curated_list():
    from pipeline.manifest import newest_build

    styles = addon_spec_styles(CURATED, Path("builds") / newest_build())
    assert list(styles) == [SURVIVAL]
    weave = styles[SURVIVAL][1]
    assert (weave["id"], weave["enabled"], weave["logChecked"]) == ("weave", False, False)
    assert (weave["detect"]["treeIndex"], weave["detect"]["ownTreeIndex"]) == (1, 2)


def test_build_addon_data_publishes_the_styles_and_no_weave_key():
    from pipeline.addondata import build_addon_data
    from pipeline.manifest import newest_build

    data = build_addon_data(newest_build())
    assert data.spec_styles[SURVIVAL][1]["id"] == "weave"
    tables = (data.bis, data.bis_raid, data.rotations, data.default_builds, data.weights)
    assert not any(":" in key for table in tables for key in table)


def test_data_lua_has_no_styles_table_when_no_spec_has_styles():
    assert "specStyles" not in render_lua(AddonData(build="x", classes={}, weights={}))
