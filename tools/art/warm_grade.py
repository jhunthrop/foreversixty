"""The optional warm grade of the existing art (design/specs/2026-12-08-book-redesign.md section 2.6).

The kept paintings (hero, cave, OG, Discord banners) are cool dusk blue. This lifts their shadows toward
umber so they sit on the leather: every pixel whose luminance is below the knee is blended toward the umber
with a weight that is `shadow_lift` at black and falls to 0 at the knee; pixels above the knee are
byte-identical to the source. No repaint, no geometry change. The output is a candidate for the side by side
decision in Task A3.1 and is never written under web/public by this tool.

    python3 tools/art/warm_grade.py <src> <dst>
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image

LUMA = np.array([0.2126, 0.7152, 0.0722])


def _rgb(hex_colour: str) -> np.ndarray:
    h = hex_colour.lstrip("#")
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float64)


def grade_array(px: np.ndarray, umber: str = "#342517", shadow_lift: float = 0.18,
                highlight_knee: float = 0.6) -> np.ndarray:
    """`px` is H x W x 3 uint8; returns the graded uint8 array of the same shape."""
    src = px.astype(np.float64)
    lum = (src / 255.0) @ LUMA
    weight = np.clip((highlight_knee - lum) / highlight_knee, 0, 1) * shadow_lift
    target = _rgb(umber)
    # Lift toward umber, never below the source: shadows warm and do not darken.
    toward = np.maximum(target, src)
    graded = src * (1 - weight[..., None]) + toward * weight[..., None]
    out = np.where((lum >= highlight_knee)[..., None], src, graded)
    return np.clip(out.round(), 0, 255).astype(np.uint8)


def warm_grade(src: Path, dst: Path, umber: str = "#342517", shadow_lift: float = 0.18,
               highlight_knee: float = 0.6) -> None:
    img = Image.open(src)
    alpha = img.getchannel("A") if img.mode == "RGBA" else None
    graded = Image.fromarray(grade_array(np.asarray(img.convert("RGB")), umber, shadow_lift, highlight_knee))
    if alpha is not None:
        graded.putalpha(alpha)
    dst.parent.mkdir(parents=True, exist_ok=True)
    fmt = {".webp": "WEBP", ".jpg": "JPEG", ".jpeg": "JPEG", ".png": "PNG"}[dst.suffix.lower()]
    options = {"quality": 90} if fmt in ("WEBP", "JPEG") else {}
    graded.save(dst, fmt, **options)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: warm_grade.py <src> <dst>")
    warm_grade(Path(sys.argv[1]), Path(sys.argv[2]))
