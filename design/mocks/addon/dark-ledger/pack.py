"""Pack the 2x PNG renders in png/ (local, ignored) into committed WebP boards."""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
SRC = HERE / "png"
OUT = HERE / "boards"
QUALITY = 88


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for png in sorted(SRC.glob("*.png")):
        dest = OUT / f"{png.stem}.webp"
        Image.open(png).convert("RGB").save(dest, "WEBP", quality=QUALITY, method=6)
        print(f"wrote {dest.name}")


if __name__ == "__main__":
    main()
