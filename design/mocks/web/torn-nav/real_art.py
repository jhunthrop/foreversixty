"""F with the owner's Nano Banana art (2026-12-08), from design/assets/art/source/.

Every texture is prepared here, not in CSS, so the page only tiles finished images:
- made seamless by blending each tile with its half-offset copy toward the edges;
- tamed: big folds and blotches removed (the tile minus a heavy blur keeps only the small grain),
  the grain scaled small, its mean moved onto the flat token colour and its contrast scaled to a
  strength (TAMED for F, 1.0 with the folds kept for "F real+");
- the seal cut from its white ground to a clean circle; the slot glyphs cut from their sheet and
  painted into the paperdoll frame's empty slots at 35% parchment.
Writes under assets/real/ and returns the CSS for `html[data-f]` (`data-art=drawn` keeps the
procedural F, `data-art=plus` shows full strength).
"""
import json
import re
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SOURCE = Path(__file__).resolve().parents[3] / "assets" / "art" / "source"
OUT = "real"
TAMED = 0.4  # texture strength in F (the owner's 30 to 50% range)


@dataclass(frozen=True)
class Tile:
    name: str
    source: str
    token: tuple[int, int, int]  # the flat colour the texture's mean lands on
    px: int  # served size (2x); shown at half that in CSS
    fold_blur: int  # px of the low-frequency (folds, blotches) removed in the tamed version


TILES = (
    Tile("paper", "parchment-tile.jpeg", (235, 225, 203), 1024, 60),
    Tile("desk", "leather-desk-tile.jpeg", (52, 37, 23), 768, 40),
    Tile("panel", "leather-panel-tile.jpeg", (43, 29, 19), 768, 40),
)


def load(name: str) -> np.ndarray:
    return np.asarray(Image.open(SOURCE / name).convert("RGB")).astype(np.float64)


def seamless(img: np.ndarray) -> np.ndarray:
    """Blend toward the half-offset copy near the edges, so the tile wraps without a seam."""
    h, w, _ = img.shape
    shifted = np.roll(img, (h // 2, w // 2), axis=(0, 1))
    wy = 1 - np.abs(np.linspace(-1, 1, h))
    wx = 1 - np.abs(np.linspace(-1, 1, w))
    weight = np.clip(np.minimum.outer(wy, wx) * 3, 0, 1)[..., None]
    return img * weight + shifted * (1 - weight)


def blur(img: np.ndarray, radius: int) -> np.ndarray:
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    return np.asarray(pil.filter(ImageFilter.GaussianBlur(radius))).astype(np.float64)


def tone(img: np.ndarray, token: tuple, strength: float, fold_blur: int | None) -> np.ndarray:
    detail = img - (blur(img, fold_blur) if fold_blur else img.mean((0, 1)))
    return np.clip(np.array(token) + detail * strength, 0, 255)


def save(arr: np.ndarray, path: Path, px: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img = Image.fromarray(arr.round().astype(np.uint8)).resize((px, px), Image.LANCZOS)
    img.save(path, "WEBP", quality=88, method=6)


def write_tiles(target: Path) -> None:
    for tile in TILES:
        base = seamless(load(tile.source))
        # The fold blur is in source px; the tile is downscaled after, so folds go and grain stays.
        save(tone(base, tile.token, TAMED, tile.fold_blur), target / OUT / f"{tile.name}.webp", tile.px)
        save(tone(base, tile.token, 1.0, None), target / OUT / f"{tile.name}-plus.webp", tile.px)


def seal_image(source: str, px: int) -> Image.Image:
    """The seal on white, cut to a clean anti-aliased circle (the ring's own outer edge), at px."""
    img = Image.open(SOURCE / source).convert("RGB")
    grey = np.asarray(img.convert("L"))
    ys, xs = np.where(grey < 225)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = min(xs.max() - xs.min(), ys.max() - ys.min()) / 2 - 6
    side = int(2 * r)
    crop = img.crop((int(cx - r), int(cy - r), int(cx - r) + side, int(cy - r) + side))
    big = side * 4
    yy, xx = np.mgrid[0:big, 0:big]
    mask = ((xx - big / 2 + 0.5) ** 2 + (yy - big / 2 + 0.5) ** 2 <= (big / 2 - 4) ** 2).astype(np.uint8) * 255
    alpha = Image.fromarray(mask).resize((side, side), Image.LANCZOS)
    crop.putalpha(alpha)
    return crop.resize((px, px), Image.LANCZOS)


def cut_seal(source: str, dst: Path, px: int) -> None:
    """seal_image written as a WEBP."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    seal_image(source, px).save(dst, "WEBP", quality=92, method=6)


# The glyph sheet's cells, left to right then down, and the frame slots that take each one.
GLYPH_ORDER = (
    "head", "neck", "shoulder", "back", "chest", "shirt", "tabard", "wrist", "hands", "waist",
    "legs", "feet", "finger", "trinket", "main_hand", "off_hand", "ranged", "relic", "ammo",
)
GLYPH_COLS, GLYPH_ROWS = 4, 5
PARCHMENT = (235, 225, 203)
GLYPH_ALPHA = 0.35
GLYPH_SHARE = 0.66  # glyph size as a share of the slot
SLOT_INSET = 0.12  # the slot's bevelled rim the blanking keeps


def glyphs() -> dict[str, Image.Image]:
    """Each glyph as an alpha mask (cream on near-black), trimmed to its ink."""
    sheet = Image.open(SOURCE / "slot-glyphs-source.jpeg").convert("L")
    cw, ch = sheet.width / GLYPH_COLS, sheet.height / GLYPH_ROWS
    out = {}
    for i, slot in enumerate(GLYPH_ORDER):
        col, row = i % GLYPH_COLS, i // GLYPH_COLS
        cell = sheet.crop((int(col * cw), int(row * ch), int((col + 1) * cw), int((row + 1) * ch)))
        a = np.clip((np.asarray(cell).astype(np.float64) - 40) / 170, 0, 1)
        ys, xs = np.where(a > 0.3)
        if len(xs) == 0:
            raise SystemExit(f"slot glyph {slot} is empty")
        mask = Image.fromarray((a * 255).astype(np.uint8)).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        out[slot] = mask
    return out


def glyph_for(slot: str) -> str:
    return slot.rstrip("12")


def paint_slots(frame: Image.Image, boxes: dict, marks: dict[str, Image.Image]) -> Image.Image:
    """Blank each slot's painted silhouette to its own dark ground and set the glyph in it."""
    out = frame.convert("RGBA")
    w, h = out.size
    for slot, box in boxes.items():
        x0, y0 = box["x"] * w / 100, box["y"] * h / 100
        bw, bh = box["w"] * w / 100, box["h"] * h / 100
        inner = (int(x0 + bw * SLOT_INSET), int(y0 + bh * SLOT_INSET), int(x0 + bw * (1 - SLOT_INSET)), int(y0 + bh * (1 - SLOT_INSET)))
        region = np.asarray(out.crop(inner).convert("RGB")).reshape(-1, 3)
        ground = tuple(int(v) for v in np.percentile(region, 25, axis=0))
        out.paste(Image.new("RGBA", (inner[2] - inner[0], inner[3] - inner[1]), ground + (255,)), inner[:2])
        mark = marks[glyph_for(slot)]
        scale = min(bw, bh) * GLYPH_SHARE / max(mark.size)
        mw, mh = max(1, round(mark.width * scale)), max(1, round(mark.height * scale))
        alpha = mark.resize((mw, mh), Image.LANCZOS).point(lambda v: int(v * GLYPH_ALPHA))
        ink = Image.new("RGBA", (mw, mh), PARCHMENT + (255,))
        ink.putalpha(alpha)
        out.alpha_composite(ink, (int(x0 + (bw - mw) / 2), int(y0 + (bh - mh) / 2)))
    return out


def write_glyph_frames(target: Path, slot_json: dict, warm_frames: list[str]) -> list[str]:
    marks = glyphs()
    written = []
    for rel in warm_frames:
        name = Path(rel).name.replace("-warm", "-glyphs")
        frame = paint_slots(Image.open(target / rel), slot_json["slots"], marks)
        frame.save(target / OUT / name, "WEBP", quality=90, method=6)
        written.append(f"{OUT}/{name}")
    return written


FIBRE_ROWS = (268, 300)  # the torn-edge strip's fibre band, in source px
FRINGE = (247, 241, 227)


def write_fibre(target: Path) -> None:
    """The deckle's fibres as a tile: the strip's fibre band, its top-to-bottom fade flattened, cut into
    segments and stacked so it has no direction; coloured the paper's fringe tone (not the source's blue-white)."""
    grey = np.asarray(Image.open(SOURCE / "parchment-torn-edge.jpeg").convert("L")).astype(np.float64)
    band = np.clip((grey[FIBRE_ROWS[0] : FIBRE_ROWS[1]] - 25) / 170, 0, 1)
    band = np.clip(band / np.maximum(band.mean(1, keepdims=True), 1e-3) * 0.62, 0, 1)
    seg = 512
    tile = np.vstack([band[:, i * seg : (i + 1) * seg] for i in range(band.shape[1] // seg)])
    rgba = np.dstack([np.full(tile.shape, c, dtype=np.float64) for c in FRINGE] + [tile * 255])
    img = Image.fromarray(rgba.astype(np.uint8), "RGBA").resize((512, 64), Image.LANCZOS)
    img.save(target / OUT / "fibre.webp", "WEBP", quality=90, method=6)


HERO = "hero-plate-source.jpeg"


def write_seals_and_hero(target: Path) -> None:
    cut_seal("lx-seal-v5-source.jpeg", target / OUT / "seal.webp", 176)
    cut_seal("lx-seal-flat-v5-source.jpeg", target / OUT / "seal-flat.webp", 48)
    hero = Image.open(SOURCE / HERO).convert("RGB")
    hero.thumbnail((2400, 1200), Image.LANCZOS)
    hero.save(target / OUT / "hero.webp", "WEBP", quality=86, method=6)


SLOT_JSON = Path(__file__).resolve().parents[4] / "web" / "src" / "lib" / "ui" / "paperdoll-slots.json"


def write_real_art(target: Path, warm_frames: list[str]) -> None:
    slot_json = json.loads(SLOT_JSON.read_text())
    write_tiles(target)
    write_fibre(target)
    write_seals_and_hero(target)
    write_glyph_frames(target, slot_json, warm_frames)


REAL = "html[data-f]:not([data-art=drawn])"  # the seal and the slot glyphs: always in F
TEXTURED = REAL  # the real textures too (owner 2026-12-08: F keeps the real art at 40%)


def real_css(asset_dir: str) -> str:
    u = f"{asset_dir}/{OUT}"
    return f"""
/* Real art (real_art.py). F: tamed; "F real+" (data-art=plus): full strength; "F drawn": the procedural stand-ins. */
{TEXTURED} {{ --real-paper: url("{u}/paper.webp"); --real-desk: url("{u}/desk.webp"); --real-panel: url("{u}/panel.webp"); }}
html[data-f][data-art=plus] {{ --real-paper: url("{u}/paper-plus.webp"); --real-desk: url("{u}/desk-plus.webp"); --real-panel: url("{u}/panel-plus.webp"); }}
{TEXTURED} :is(.lpaper-sheet, .paper-sheet) {{ background: var(--real-paper) 0 0 / 512px 512px, var(--paper); }}
{TEXTURED} :is(.lpaper-fringe, .paper-fringe) {{ background: url("{u}/fibre.webp") 0 0 / 256px 32px; }}
{TEXTURED} {{ --d-leather: var(--real-desk) 0 0 / 384px 384px, #342517; }}
{TEXTURED} .ui-surface {{ background: linear-gradient(var(--f-panel-lit), transparent 140px), var(--real-panel) 0 0 / 384px 384px, var(--f-panel); }}
{REAL}:not([data-logo]) img[src$="seal-88.webp"] {{ content: url("{u}/seal.webp"); }}
{REAL}:not([data-doll=old]) .pdf-frame {{ background-image: image-set(url("{u}/paperdoll-frame@1x-glyphs.webp") 1x, url("{u}/paperdoll-frame@2x-glyphs.webp") 2x) !important; }}
"""


HOME = (
    '<section class="f-home" aria-label="Home header"><div class="f-home-plate">'
    '<img src="{asset_dir}/real/hero.webp" alt="" width="1200" height="514">'
    '<div class="f-home-copy"><h1>Play your class better</h1>'
    '<p>Gear, talents, rotations and the sim for every spec at 60, built for Forever.</p>'
    '<div class="f-home-actions"><a class="f-btn f-btn-primary" href="#">Your best in slot</a>'
    '<a class="f-btn" href="#">Tier list</a></div></div></div></section>'
)

HOME_CSS = """
.f-home { display: none; }
html[data-f][data-home=""] #main > :not(.f-home) { display: none; }
html[data-f][data-home=""] .f-home { display: block; padding: 28px 40px 40px; }
.f-home-plate { position: relative; padding: 7px; background: var(--real-paper, none) 0 0 / 512px 512px, var(--paper);
  box-shadow: 0 1px 0 rgb(0 0 0 / .5), 0 3px 5px rgb(0 0 0 / .35), 0 14px 30px rgb(0 0 0 / .4); }
.f-home-plate > img { display: block; width: 100%; height: auto; aspect-ratio: 3061 / 1312; object-fit: cover; }
.f-home-copy { position: absolute; left: 7px; top: 7px; bottom: 7px; width: 44%; padding: 44px 48px; display: flex; flex-direction: column;
  justify-content: center; gap: 14px; }
.f-home-copy h1 { margin: 0; font: 400 46px/1.1 var(--font-title); color: #f6ecd8; text-shadow: 0 1px 3px rgb(0 0 0 / .7); }
.f-home-copy p { margin: 0; max-width: 30em; font: 500 17px/1.45 var(--font-body); color: #eadfca; text-shadow: 0 1px 2px rgb(0 0 0 / .8); }
.f-home-actions { display: flex; gap: 10px; margin-top: 6px; }
"""


def home_markup(doc: str, asset_dir: str) -> str:
    doc, n = re.subn(r'(<main id="main"[^>]*>)', lambda m: m.group(1) + HOME.format(asset_dir=asset_dir), doc, count=1)
    if n == 0:
        raise SystemExit("main not found for the home header")
    return doc
