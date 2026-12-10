"""Joins a render and its board at one height, side by side, for the dark-ledger review.

Usage: python3 side_by_side.py <render.png> <board.png> <out.png> [height]
"""
import sys

from PIL import Image

DEFAULT_HEIGHT = 1600
GAP = 24
GROUND = (22, 17, 13)


def scaled(path: str, height: int) -> Image.Image:
    image = Image.open(path).convert("RGB")
    return image.resize((round(image.width * height / image.height), height), Image.LANCZOS)


def main() -> None:
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    height = int(sys.argv[4]) if len(sys.argv) > 4 else DEFAULT_HEIGHT
    left, right = scaled(sys.argv[1], height), scaled(sys.argv[2], height)
    sheet = Image.new("RGB", (left.width + GAP + right.width, height), GROUND)
    sheet.paste(left, (0, 0))
    sheet.paste(right, (left.width + GAP, 0))
    sheet.save(sys.argv[3])


if __name__ == "__main__":
    main()
