"""Writes the dark ledger's ornate plate frame (design/specs/2026-12-08-dark-ledger-components.md,
Plate and GiltCorner) as a nine-slice SVG into web/public/art/ledger/:

  frame-ornate.svg  the ornate level: the gilt double rule with a filigree bracket in each corner

The framed and lead levels are plain double rules, drawn in CSS (ui/panel.css). The file is SIZE px
square, sliced at SLICE (ui/panel.css: border-image ... SLICE / SLICE px): the
corners are the four SLICE px squares, the edges the rules between them, stretched. One corner is
drawn and mirrored into the other three, so the four always match.

Run: python3 design/mocks/web/dark-ledger/make_frames.py
"""
from __future__ import annotations

from pathlib import Path

SIZE = 104
SLICE = 48
OUT = Path(__file__).resolve().parents[4] / "web/public/art/ledger"
GILT = "#d8b25a"
GILT_HI = "#f3d68e"
SHADOW = "#0b0603"
RULES = (2.5, 7.5)  # the double rule's two lines, px in from the frame's edge

# One top-left bracket in a SLICE px square: the L that caps the rules, a scrolled C at each arm's
# end, an acanthus leaf on the diagonal and a bead at its tip.
BRACKET = " ".join(
    [
        "M2.5 40 V2.5 H40",  # the L over the outer rule
        "M7.5 30 V7.5 H30",  # the L over the inner rule
        "M2.5 40 c0 4 5 6 8 3 c2 -2 0 -5 -2 -4",  # the down arm's scroll
        "M40 2.5 c4 0 6 5 3 8 c-2 2 -5 0 -4 -2",  # the across arm's scroll
        "M11 11 C16 11 22 14 24 24 C14 22 11 16 11 11 Z",  # the leaf
        "M11 11 L20 20",  # its vein
        "M24 10 c-4 2 -6 6 -5 9",  # a tendril off the across arm
        "M10 24 c2 -4 6 -6 9 -5",  # a tendril off the down arm
    ]
)


def _rules(colour: str, width: float) -> str:
    lines = []
    for inset in RULES:
        far = SIZE - inset
        lines.append(
            f'<rect x="{inset}" y="{inset}" width="{far - inset}" height="{far - inset}" '
            f'fill="none" stroke="{colour}" stroke-width="{width}"/>'
        )
    return "".join(lines)


def _corners() -> str:
    transforms = [
        "",
        f"translate({SIZE} 0) scale(-1 1)",
        f"translate(0 {SIZE}) scale(1 -1)",
        f"translate({SIZE} {SIZE}) scale(-1 -1)",
    ]
    out = []
    for t in transforms:
        attr = f' transform="{t}"' if t else ""
        out.append(
            f'<g{attr} fill="none" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="{BRACKET}" stroke="{SHADOW}" stroke-opacity=".7" stroke-width="3.2" transform="translate(.6 .9)"/>'
            f'<path d="{BRACKET}" stroke="{GILT}" stroke-width="2"/>'
            f'<path d="{BRACKET}" stroke="{GILT_HI}" stroke-opacity=".55" stroke-width=".7" transform="translate(-.3 -.4)"/>'
            f'<circle cx="25.5" cy="25.5" r="2" fill="{GILT}"/>'
            "</g>"
        )
    return "".join(out)


def _svg(body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" width="{SIZE}" '
        f'height="{SIZE}">{body}</svg>\n'
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    files = {
        "frame-ornate.svg": _svg(_rules(GILT, 1) + _corners()),
    }
    for name, text in files.items():
        (OUT / name).write_text(text)


if __name__ == "__main__":
    main()
