"""Writes the book's three static tear SVGs (design/specs/2026-12-08-book-redesign.md section 2.8).

The tear is F-lit's: build.py's e_shapes recipe ([(220, 2.2), (70, 2.0), (23, 1.6), (8, 1.1),
(4, 0.6)], points every 3 px, bites, seed 1108, fringe gap median 1.6 px). This reads e_shapes'
own polygons back into offsets from the tear's centre line, so the recipe lives in build.py only,
then closes each strip so it tiles:

  tear-v.svg  24 x 2048, the nav's right edge (paper on the left), repeats down
  tear-h.svg  2048 x 24, the bar's lower edge (paper on top), repeats across
  tear-c.svg  24 x 24, the inner corner where the two meet

Run: python3 design/mocks/web/torn-nav/emit_tear.py web/public/art/book
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

import build

STRIP = 24  # px across a strip; the tear's centre line runs down its middle
LENGTH = 2048  # px along a strip before it repeats
SEAM = 48  # px over which a strip's end is eased onto its start so the repeat has no step
SHEET = "#ebe1cb"
FRINGE = "#f7f1e3"
POINT = re.compile(r"(-?[\d.]+)px (-?[\d.]+)px")


def _legs(polygon: str) -> tuple[list[float], list[float]]:
    """Offsets past the centre line along the bar (left to right) and down the nav, per 3 px step."""
    line = build.l_centre_line()
    points = [(float(x), float(y)) for x, y in POINT.findall(polygon)][1:]  # drop "3200px 0"
    points = points[: len(line)]
    across: list[float] = []
    down: list[float] = []
    for (x, y, nx, ny), (px, py) in zip(line, points):
        if ny == 1.0:
            across.append(py - y)
        elif nx == 1.0:
            down.append(px - x)
    return across[::-1], down


def _tiled(offsets: list[float]) -> list[float]:
    """LENGTH px of offsets every EDGE_STEP px whose last point equals its first."""
    step = build.EDGE_STEP
    count = LENGTH // step + 1
    if len(offsets) < count + 1:
        raise ValueError(f"tear leg has {len(offsets)} points, needs {count + 1}")
    run = offsets[:count]
    ease = SEAM // step
    out = list(run)
    for k in range(ease):
        weight = (k + 1) / ease
        i = count - ease + k
        out[i] = run[i] * (1 - weight) + run[0] * weight
    return out + [run[0]]


def _positions(count: int) -> list[float]:
    step = build.EDGE_STEP
    return [min(i * step, LENGTH) for i in range(count - 1)] + [LENGTH]


def _fmt(v: float) -> str:
    return f"{v:.1f}".rstrip("0").rstrip(".")


def _vertical_path(offsets: list[float]) -> str:
    centre = STRIP / 2
    pts = [f"{_fmt(centre + d)} {_fmt(y)}" for d, y in zip(offsets, _positions(len(offsets)))]
    return f"M0 0L{'L'.join(pts)}L0 {LENGTH}Z"


def _horizontal_path(offsets: list[float]) -> str:
    centre = STRIP / 2
    pts = [f"{_fmt(x)} {_fmt(centre + d)}" for d, x in zip(offsets, _positions(len(offsets)))]
    return f"M0 0L{'L'.join(pts)}L{LENGTH} 0Z"


def _corner_path(across: list[float], down: list[float]) -> str:
    """The paper's inner corner: the bar's edge along the top, the nav's edge down the left."""
    c = STRIP / 2
    step = build.EDGE_STEP
    span = range(STRIP // step + 1)
    top = [f"{_fmt(i * step)} {_fmt(c + across[i])}" for i in reversed(span)]
    left = [f"{_fmt(c + down[i])} {_fmt(i * step)}" for i in span]
    # Paper is the union of the band above the bar's edge and the band left of the nav's edge.
    return f"M0 0L{STRIP} 0L{'L'.join(top)}ZM0 0L{'L'.join(left)}L0 {STRIP}Z"


def _svg(width: int, height: int, fringe: str, sheet: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" shape-rendering="geometricPrecision">'
        f'<path fill="{FRINGE}" d="{fringe}"/><path fill="{SHEET}" d="{sheet}"/></svg>\n'
    )


def emit(out_dir: Path, seed: int = build.SEED) -> list[Path]:
    build.SEED = seed
    build.EDGE_HEIGHT = max(build.EDGE_HEIGHT, LENGTH + build.TOP_H + 200)
    shapes = build.e_shapes()
    sheet_across, sheet_down = _legs(shapes["E_L_SHEET"])
    fringe_across, fringe_down = _legs(shapes["E_L_FRINGE"])
    v_sheet, v_fringe = _tiled(sheet_down), _tiled(fringe_down)
    h_sheet, h_fringe = _tiled(sheet_across), _tiled(fringe_across)
    out_dir.mkdir(parents=True, exist_ok=True)
    files = {
        "tear-v.svg": _svg(STRIP, LENGTH, _vertical_path(v_fringe), _vertical_path(v_sheet)),
        "tear-h.svg": _svg(LENGTH, STRIP, _horizontal_path(h_fringe), _horizontal_path(h_sheet)),
        "tear-c.svg": _svg(STRIP, STRIP, _corner_path(fringe_across, fringe_down),
                           _corner_path(sheet_across, sheet_down)),
    }
    written = []
    for name, text in files.items():
        path = out_dir / name
        path.write_text(text)
        written.append(path)
    return written


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: emit_tear.py <out dir>")
    for p in emit(Path(sys.argv[1])):
        print(p)
