"""Playstyles in the addon's data (design/specs/2026-12-07-survival-playstyles.md 4.7, 9.5).

A style is a variant of one spec key, never a spec of its own: `Gear.specOf` still returns
`hunter-survival`. The default style's data keeps the bare spec key; every other style's
builds, weights, BiS bands and rotation are keyed `<spec>:<style>` (`hunter-survival:weave`).

The gate: a non-default style's data reaches Data.lua only while curated/specs.json has the
style `enabled` AND its data exists (a BiS band with `style`, a `<spec>.<style>.json` APL,
an addon-builds.json entry). A styled band never falls into the default list.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from pipeline.specs import load_specs, resolve_styles, styles_json

#: Separates the spec from the style in a Data.lua key.
STYLE_SEPARATOR = ":"
#: Separates the spec from the style in an APL file stem (`hunter-survival.weave.json`).
APL_STYLE_SEPARATOR = "."
#: A style's APL sits in this folder under data/curated/apl (the engine lane's layout:
#: apl_sync copies `variants/hunter-survival.weave.json` to sim/request/apl).
APL_VARIANTS_DIR = "variants"


def style_key(spec: str, style: str) -> str:
    """The Data.lua key of a non-default style's data."""
    return f"{spec}{STYLE_SEPARATOR}{style}"


@dataclass(frozen=True)
class StyleGate:
    """Which styles the addon data carries, read once from curated/specs.json."""

    #: spec -> its default style id (only specs with styles).
    defaults: dict[str, str] = field(default_factory=dict)
    #: spec -> its enabled non-default style ids, in curated order.
    extras: dict[str, tuple[str, ...]] = field(default_factory=dict)

    def is_default(self, spec: str, style: str | None) -> bool:
        """A band with no `style`, or the spec's default style, is the default list's."""
        return style is None or style == self.defaults.get(spec)

    def enabled_keys(self) -> list[str]:
        return [
            style_key(spec, style) for spec in sorted(self.extras) for style in self.extras[spec]
        ]


def load_style_gate(curated_dir: Path = Path("curated")) -> StyleGate:
    defaults: dict[str, str] = {}
    extras: dict[str, tuple[str, ...]] = {}
    for spec in load_specs(curated_dir):
        if not spec.styles:
            continue
        defaults[spec.spec] = next(style.id for style in spec.styles if style.default)
        enabled = tuple(s.id for s in spec.styles if s.enabled and not s.default)
        if enabled:
            extras[spec.spec] = enabled
    return StyleGate(defaults=defaults, extras=extras)


def addon_spec_styles(curated_dir: Path, build_dir: Path) -> dict[str, list[dict[str, Any]]]:
    """Data.lua's `specStyles`: each spec with styles, every style listed (a disabled one too,
    so the addon can name it), its detect tree resolved on this build. A class whose talent
    trees the build directory does not hold is left out, as the spec icons are."""
    talents = build_dir / "talents"
    specs = [
        s
        for s in load_specs(curated_dir)
        if s.styles and (talents / f"{s.class_slug}.json").exists()
    ]
    if not specs:
        return {}
    trees = resolve_styles(specs, build_dir)
    return {spec.spec: _with_own_tree(spec.tree_index, styles_json(spec, trees)) for spec in specs}


def _with_own_tree(own: int, styles: list[dict[str, Any]] | None) -> list[dict[str, Any]]:
    """Each detect rule also names the spec's own tree, the one that must lead: the addon
    reads both trees off the rule and never derives a spec from a tab name."""
    return [
        {**style, "detect": {**style["detect"], "ownTreeIndex": own}}
        if "detect" in style
        else style
        for style in styles or []
    ]


def split_styled_bands(spec: str, payload: dict, gate: StyleGate) -> dict[str, dict]:
    """bis/<spec>.json's payload split by style: the bare spec key keeps the default bands;
    each enabled style with at least one band gets `<spec>:<style>` and only its bands. The
    rest of the payload (presets) is shared."""
    bands = payload.get("bands", [])
    split = {
        spec: {**payload, "bands": [b for b in bands if gate.is_default(spec, b.get("style"))]}
    }
    for style in gate.extras.get(spec, ()):
        own = [band for band in bands if band.get("style") == style]
        if own:
            split[style_key(spec, style)] = {**payload, "bands": own}
    return split


def apl_specs(apl_dir: Path) -> list[str]:
    """The specs with an APL of their own: a style's APL (`<spec>.<style>.json`) is not one."""
    if not apl_dir.exists():
        return []
    return sorted(p.stem for p in apl_dir.glob("*.json") if APL_STYLE_SEPARATOR not in p.stem)


def style_apl_stems(apl_dir: Path, gate: StyleGate) -> dict[str, tuple[str, str]]:
    """`<spec>:<style>` -> (spec, APL path stem under `apl_dir`) for each enabled style whose
    APL exists in the variants folder."""
    stems: dict[str, tuple[str, str]] = {}
    for spec in sorted(gate.extras):
        for style in gate.extras[spec]:
            stem = f"{APL_VARIANTS_DIR}/{spec}{APL_STYLE_SEPARATOR}{style}"
            if (apl_dir / f"{stem}.json").exists():
                stems[style_key(spec, style)] = (spec, stem)
    return stems


def gate_keys[T](table: dict[str, T], gate: StyleGate) -> dict[str, T]:
    """`table` without the `<spec>:<style>` entries of a style that is not enabled."""
    enabled = set(gate.enabled_keys())
    return {
        key: value for key, value in table.items() if STYLE_SEPARATOR not in key or key in enabled
    }
