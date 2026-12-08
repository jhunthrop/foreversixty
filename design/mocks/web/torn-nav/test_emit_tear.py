"""pytest: the static tear SVGs tile, keep their sizes and are deterministic (book spec 2.8)."""
from __future__ import annotations

import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

import emit_tear  # noqa: E402

POINTS = re.compile(r"(-?[\d.]+) (-?[\d.]+)")


@pytest.fixture(scope="module")
def out(tmp_path_factory: pytest.TempPathFactory) -> Path:
    d = tmp_path_factory.mktemp("tear")
    emit_tear.emit(d)
    return d


def _paths(svg: str) -> list[list[tuple[float, float]]]:
    return [[(float(x), float(y)) for x, y in POINTS.findall(d)] for d in re.findall(r' d="([^"]+)"', svg)]


def _view_box(svg: str) -> str:
    return re.search(r'viewBox="([^"]+)"', svg).group(1)


def test_vertical_tiles(out: Path) -> None:
    svg = (out / "tear-v.svg").read_text()
    assert _view_box(svg) == "0 0 24 2048"
    for path in _paths(svg):
        edge = path[1:-1]  # between the M0 0 and the closing L0 2048
        assert edge[0][1] == 0 and edge[-1][1] == 2048
        assert edge[0][0] == edge[-1][0]


def test_horizontal_tiles(out: Path) -> None:
    svg = (out / "tear-h.svg").read_text()
    assert _view_box(svg) == "0 0 2048 24"
    for path in _paths(svg):
        edge = path[1:-1]
        assert edge[0][0] == 0 and edge[-1][0] == 2048
        assert edge[0][1] == edge[-1][1]


def test_corner_is_24(out: Path) -> None:
    assert _view_box((out / "tear-c.svg").read_text()) == "0 0 24 24"


def test_edges_stay_inside_the_strip(out: Path) -> None:
    for name in ("tear-v.svg", "tear-h.svg", "tear-c.svg"):
        for path in _paths((out / name).read_text()):
            for x, y in path:
                assert -0.5 <= min(x, y) and max(x, y) <= 2048.5


def test_deterministic(tmp_path: Path) -> None:
    a, b = tmp_path / "a", tmp_path / "b"
    emit_tear.emit(a)
    emit_tear.emit(b)
    for name in ("tear-v.svg", "tear-h.svg", "tear-c.svg"):
        assert (a / name).read_bytes() == (b / name).read_bytes()


def test_paints_fringe_and_sheet(out: Path) -> None:
    for name in ("tear-v.svg", "tear-h.svg", "tear-c.svg"):
        svg = (out / name).read_text()
        assert 'fill="#f7f1e3"' in svg and 'fill="#ebe1cb"' in svg
        assert "<filter" not in svg
