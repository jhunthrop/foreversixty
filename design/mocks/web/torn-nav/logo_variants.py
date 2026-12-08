"""The LX logo question (owner 2026-12-08): is the teal enamel out of place on the warm page?

Recolours only the enamel field of the existing seal art (web/dist/art/seal-128.webp, 256 px): the
teal pixels are found by hue and saturation (doll_warm.cold_weight) and remapped onto a ramp keyed by
their own luminance, so the bronze ring and the gilt LX lettering keep their pixels. Writes mock-only
copies under assets/art/ and the Logo sheet's markup.
"""
import shutil
from dataclasses import dataclass
from pathlib import Path

from doll_warm import retone

SOURCE = "art/seal-128.webp"
DISC = "art/seal-disc-128.webp"  # the paperdoll medallion's seal (no ring: the frame paints it)
CHOSEN = "b"  # owner 2026-12-08: oxblood is the logo in F
NAV_PX, APP_PX = 40, 180


@dataclass(frozen=True)
class Variant:
    key: str
    name: str
    stops: tuple | None  # None: today's art
    lift: float = 1.0


VARIANTS = (
    Variant("a", "Today: teal enamel", None),
    Variant(
        "b", "Oxblood, the nav ribbon's red",
        ((0.0, (30, 6, 4)), (0.35, (92, 22, 15)), (0.7, (158, 42, 30)), (1.0, (222, 128, 104))),
    ),
    Variant(
        "c", "Dark umber leather, gilt LX",
        ((0.0, (16, 10, 6)), (0.35, (44, 29, 18)), (0.7, (82, 57, 36)), (1.0, (148, 112, 78))), 0.9,
    ),
    Variant(
        "d", "Verdigris: today's teal, deeper and greyer",
        ((0.0, (8, 20, 18)), (0.35, (30, 62, 57)), (0.7, (66, 112, 101)), (1.0, (146, 186, 172))), 0.92,
    ),
)


def variant_path(v: Variant) -> str:
    return SOURCE if v.stops is None else SOURCE.replace(".webp", f"-{v.key}.webp")


def write_logo_variants(dist: Path, target: Path) -> None:
    (target / SOURCE).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(dist / SOURCE, target / SOURCE)
    for v in VARIANTS:
        if v.stops is not None:
            retone(dist / SOURCE, target / variant_path(v), v.stops, lift=v.lift)
    chosen = chosen_variant()
    retone(dist / DISC, target / chosen_disc_path(), chosen.stops, lift=chosen.lift)


def chosen_variant() -> Variant:
    return next(v for v in VARIANTS if v.key == CHOSEN)


def chosen_disc_path() -> str:
    return DISC.replace(".webp", f"-{CHOSEN}.webp")


def logo_css(asset_dir: str) -> str:
    """F uses the chosen logo; `data-logo` swaps every seal in the page header for a variant (the in-place shots)."""
    chosen = (
        f'html[data-f]:not([data-logo]) img[src$="seal-88.webp"] {{ content: url("{asset_dir}/{variant_path(chosen_variant())}"); }}\n'
        f'html[data-f]:not([data-doll=old]) .pdf-medal-img {{ content: url("{asset_dir}/{chosen_disc_path()}"); }}\n'
    )
    return chosen + "\n".join(
        f'html[data-logo={v.key}] img[src$="seal-88.webp"] {{ content: url("{asset_dir}/{variant_path(v)}"); }}'
        for v in VARIANTS
        if v.stops is not None
    )


def logo_card(v: Variant, asset_dir: str) -> str:
    src = f"{asset_dir}/{variant_path(v)}"
    return (
        f'<figure class="ml-card"><figcaption>{v.key.upper()}. {v.name}</figcaption><div class="ml-sizes">'
        f'<i class="ml-paper"><img src="{src}" width="{NAV_PX}" height="{NAV_PX}" alt=""><small>40</small></i>'
        f'<i class="ml-paper"><img src="{src}" width="{NAV_PX * 2}" height="{NAV_PX * 2}" alt=""><small>2x</small></i>'
        f'<i class="ml-dark"><img src="{src}" width="{APP_PX}" height="{APP_PX}" alt=""></i></div>'
        f'<img class="ml-place" src="shots/logo-{v.key}-in-place.png" width="360" height="120" '
        'alt="" title="In the F header at 1440"></figure>'
    )


def logo_sheet(asset_dir: str) -> str:
    return (
        '<div class="mock-icons mock-logo" hidden data-mock-logo><div class="mock-logo-sheet" role="img" '
        'aria-label="The LX logo in four enamels: nav size on the paper, 2x, app icon on the leather, in the F header">'
        + "".join(logo_card(v, asset_dir) for v in VARIANTS)
        + "</div></div>"
    )


LOGO_SHEET_CSS = """
.mock-logo { place-items: start; padding: 20px; overflow: auto; }
.mock-logo-sheet { display: grid; grid-template-columns: repeat(2, auto); gap: 18px 28px; padding: 20px 24px;
  background: #1d140d; color: #e9e0cf; font: 13px/1.35 var(--font-body); }
.mock-logo-sheet figure { margin: 0; display: grid; gap: 8px; }
.mock-logo-sheet figcaption { font-weight: 600; color: #d9cbb0; }
.mock-logo-sheet .ml-sizes { display: flex; gap: 10px; align-items: end; }
.mock-logo-sheet i { position: relative; display: grid; place-items: center; border-radius: 6px; }
.mock-logo-sheet small { position: absolute; left: 6px; bottom: 3px; font: 600 10px var(--font-body); color: #6b5640; font-style: normal; }
.mock-logo-sheet .ml-paper { width: 96px; height: 96px; background: #ebe1cb; }
.mock-logo-sheet .ml-dark { width: 196px; height: 196px; background: var(--d-leather, #24170e); }
.mock-logo-sheet img { display: block; }
.mock-logo-sheet .ml-place { width: 408px; height: 136px; object-fit: cover; object-position: left top; border-radius: 4px; }
"""
