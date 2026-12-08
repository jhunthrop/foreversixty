"""pytest: the warm grade leaves highlights alone and warms the shadows without darkening them."""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))

from warm_grade import LUMA, grade_array, warm_grade  # noqa: E402

KNEE = 0.6


def _dusk(seed: int = 7) -> np.ndarray:
    """A cool test painting: blue shadows to pale highlights."""
    rng = np.random.default_rng(seed)
    base = np.linspace(0, 1, 64)[None, :, None] * np.array([210, 220, 255])[None, None, :]
    noise = rng.integers(-12, 12, size=(48, 64, 3))
    return np.clip(base + noise + np.array([10, 18, 40]), 0, 255).astype(np.uint8)


def _lum(px: np.ndarray) -> np.ndarray:
    return (px.astype(np.float64) / 255.0) @ LUMA


def test_highlights_untouched(tmp_path: Path) -> None:
    src = _dusk()
    out = grade_array(src)
    bright = _lum(src) >= KNEE
    assert bright.any()
    assert np.array_equal(out[bright], src[bright])
    a, b = tmp_path / "a.png", tmp_path / "b.png"
    Image.fromarray(src).save(a)
    warm_grade(a, b)
    on_disk = np.asarray(Image.open(b).convert("RGB"))
    assert np.array_equal(on_disk[bright], src[bright])


def test_shadows_warm() -> None:
    src = _dusk()
    out = grade_array(src)
    lum = _lum(src)
    dark = lum <= np.quantile(lum, 0.1)
    before, after = src[dark].astype(float).mean(0), out[dark].astype(float).mean(0)
    # Warmer: red gains on blue; and never darker.
    assert (after[0] - after[2]) > (before[0] - before[2])
    assert _lum(out[dark][None]).mean() >= _lum(src[dark][None]).mean()


def test_same_size(tmp_path: Path) -> None:
    a, b = tmp_path / "a.webp", tmp_path / "b.webp"
    Image.fromarray(_dusk()).save(a, "WEBP", lossless=True)
    warm_grade(a, b)
    assert Image.open(b).size == Image.open(a).size
