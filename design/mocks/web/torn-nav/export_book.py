"""Exports the book's production art (design/specs/2026-12-08-book-redesign.md section 2.6).

One entry over real_art.py's writers, so the mock and the site share every texture recipe:

  paper.webp, desk.webp, panel.webp   the tamed, seamless tiles (means on the flat tokens)
  fibre.webp                          the deckle's fibre tile
  seal.webp, seal-256.webp            the painted oxblood LX seal, 176 and 256 px
  seal-flat.svg                       the flat seal traced in its three inks (24 px and below, favicon)
  slot-glyphs/<slot>.svg              one currentColor glyph per paperdoll slot
  ../paperdoll-frame@{1,2}x.webp      the warm interim frame with glyphs, replaced in place once
  ../../favicon.svg, favicon.ico, apple-touch-icon.png   the web's own icons from the same seals

Run: python3 design/mocks/web/torn-nav/export_book.py web/public/art/book
"""
from __future__ import annotations

import io
import json
import shutil
import sys
import tempfile
from pathlib import Path

import cairosvg
import cv2
import numpy as np
from PIL import Image

import doll_warm
import real_art

HERE = Path(__file__).resolve().parent
TRACE_EPSILON = 1.2  # contour simplification in source px (design/assets/icons/ui/trace.py's value)
MIN_AREA = 100  # traced specks below this many source px are noise
FLAT_SEAL = "lx-seal-flat-v5-source.jpeg"
# The flat seal's three inks, each the class a source pixel is nearest to (white is the ground).
FLAT_INKS = {
    "ground": (255, 255, 255),
    "#1c120c": (28, 18, 12),
    "#d8b25a": (216, 178, 90),
    "#9e2a1e": (158, 42, 30),
}
DOLL_FRAMES = ("paperdoll-frame@1x.webp", "paperdoll-frame@2x.webp")
COLD_LEFT = 0.01  # a frame whose mean cold weight is under this is already warm
FAVICON_ICO_PX = (16, 32, 48)
APPLE_TOUCH_PX = 180


def _contour_path(mask: np.ndarray, scale: float) -> str:
    contours, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    parts = []
    for contour in contours:
        if cv2.contourArea(contour) < MIN_AREA:
            continue
        points = cv2.approxPolyDP(contour, TRACE_EPSILON, True).reshape(-1, 2)
        parts.append("M" + "L".join(f"{x * scale:.1f} {y * scale:.1f}" for x, y in points) + "Z")
    return "".join(parts)


def trace_flat_seal(dst: Path, view: int = 256) -> None:
    """The flat seal as three stacked fills (outline disc, gilt, oxblood), even-odd, in a square viewBox."""
    rgb = np.asarray(Image.open(real_art.SOURCE / FLAT_SEAL).convert("RGB")).astype(np.int32)
    names = list(FLAT_INKS)
    inks = np.array([FLAT_INKS[n] for n in names])
    nearest = np.argmin(((rgb[:, :, None, :] - inks[None, None]) ** 2).sum(-1), axis=-1)
    ink = nearest != names.index("ground")
    ys, xs = np.where(ink)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    side = max(x1 - x0, y1 - y0)
    crop = nearest[y0 : y0 + side, x0 : x0 + side]
    scale = view / side
    layers = []
    disc = (crop != names.index("ground")).astype(np.uint8) * 255
    layers.append(("#1c120c", disc))
    for colour in ("#d8b25a", "#9e2a1e"):
        layers.append((colour, (crop == names.index(colour)).astype(np.uint8) * 255))
    paths = "".join(
        f'<path fill="{colour}" fill-rule="evenodd" d="{_contour_path(mask, scale)}"/>' for colour, mask in layers
    )
    dst.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view} {view}">{paths}</svg>\n')


def write_slot_glyphs(dst: Path) -> list[Path]:
    """One currentColor SVG per paperdoll slot (finger1 and finger2 share the ring glyph)."""
    slots = json.loads(real_art.SLOT_JSON.read_text())["slots"]
    marks = real_art.glyphs()
    dst.mkdir(parents=True, exist_ok=True)
    written = []
    for slot in slots:
        mask = (np.asarray(marks[real_art.glyph_for(slot)]) > 0.3 * 255).astype(np.uint8) * 255
        h, w = mask.shape
        side = max(h, w)
        pad = round(side * 0.06)
        canvas = np.zeros((side + 2 * pad, side + 2 * pad), np.uint8)
        oy, ox = pad + (side - h) // 2, pad + (side - w) // 2
        canvas[oy : oy + h, ox : ox + w] = mask
        view = canvas.shape[0]
        path = dst / f"{slot}.svg"
        path.write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view} {view}">'
            f'<path fill="currentColor" fill-rule="evenodd" d="{_contour_path(canvas, 1.0)}"/></svg>\n'
        )
        written.append(path)
    return written


def _is_warm(frame: Path) -> bool:
    rgb = np.asarray(Image.open(frame).convert("RGB")).astype(np.float64) / 255.0
    return float(doll_warm.cold_weight(rgb).mean()) < COLD_LEFT


def warm_doll(art_dir: Path, work: Path) -> list[Path]:
    """The warm interim paperdoll frame with glyphs, replacing the cold frame in place, once."""
    frames = [art_dir / name for name in DOLL_FRAMES]
    if all(_is_warm(f) for f in frames):
        return []
    (work / real_art.OUT).mkdir(parents=True, exist_ok=True)
    for name in DOLL_FRAMES:
        (work / "art").mkdir(parents=True, exist_ok=True)
        shutil.copy(art_dir / name, work / "art" / name)
    warm = doll_warm.write_warm_doll(work, work)
    painted = real_art.write_glyph_frames(work, json.loads(real_art.SLOT_JSON.read_text()), warm)
    out = []
    for name, rel in zip(DOLL_FRAMES, painted):
        shutil.copy(work / rel, art_dir / name)
        out.append(art_dir / name)
    return out


def write_favicons(public: Path, flat_svg: Path) -> list[Path]:
    """The web's own icons: favicon.svg (the flat seal, byte for byte), favicon.ico (the flat seal rendered at
    each size, never a downscale) and apple-touch-icon.png (the painted seal at 180 px)."""
    shutil.copyfile(flat_svg, public / "favicon.svg")
    sized = [
        Image.open(io.BytesIO(cairosvg.svg2png(url=str(flat_svg), output_width=px, output_height=px))).convert("RGBA")
        for px in FAVICON_ICO_PX
    ]
    sized[-1].save(public / "favicon.ico", format="ICO", sizes=[im.size for im in sized], append_images=sized[:-1])
    with tempfile.TemporaryDirectory() as tmp:
        painted = Path(tmp) / "touch.webp"
        real_art.cut_seal("lx-seal-v5-source.jpeg", painted, APPLE_TOUCH_PX)
        Image.open(painted).save(public / "apple-touch-icon.png", optimize=True)
    return [public / "favicon.svg", public / "favicon.ico", public / "apple-touch-icon.png"]


def export(out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        real_art.write_tiles(work)
        real_art.write_fibre(work)
        written = []
        for name in ("paper", "desk", "panel", "fibre"):
            shutil.copy(work / real_art.OUT / f"{name}.webp", out_dir / f"{name}.webp")
            written.append(out_dir / f"{name}.webp")
        real_art.cut_seal("lx-seal-v5-source.jpeg", out_dir / "seal.webp", 176)
        real_art.cut_seal("lx-seal-v5-source.jpeg", out_dir / "seal-256.webp", 256)
        trace_flat_seal(out_dir / "seal-flat.svg")
        written += [out_dir / "seal.webp", out_dir / "seal-256.webp", out_dir / "seal-flat.svg"]
        written += write_slot_glyphs(out_dir / "slot-glyphs")
        written += warm_doll(out_dir.parent, work / "doll")
        written += write_favicons(out_dir.parent.parent, out_dir / "seal-flat.svg")
    return written


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: export_book.py <out dir, e.g. web/public/art/book>")
    for p in export(Path(sys.argv[1])):
        print(p)
