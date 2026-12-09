"""Copies the Roborazzi renders of the seven dark-ledger boards into the review folder, with a
side-by-side against each board (design/reviews/2026-12-09-dark-ledger/android/).

Usage: python3 apps/android/tools/dark_ledger_captures.py   (from the repo root, after recordRoborazziDebug)
"""
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[3]
SHOTS = ROOT / "apps/android/app/src/test/screenshots"
BOARDS = ROOT / "design/mocks/apps/dark-ledger/png"
OUT = ROOT / "design/reviews/2026-12-09-dark-ledger/android"
PHONE_HEIGHT = 2401
SIDE_HEIGHT = 1600
GAP = 24
GROUND = (22, 17, 13)
# The caption over each half of a side-by-side, so a reviewer can tell the build from the board.
CAPTION_FONT = ROOT / "apps/shared/fonts/Barlow-SemiBold.ttf"
CAPTION_SIZE = 30
CAPTION_PAD = 10
CAPTION_INK = (242, 230, 207)
CAPTION_PLATE = (10, 7, 5)

# Board -> the render that shows it, each drawn from the contract fixtures (BoardCaptureTest, the raid page,
# the push and the widgets; the lock board joins the push and the widgets).
SCREENS = {
    "android-1-home": ["board/android-1-home.png"],
    "android-2-guild": ["board/android-2-guild.png"],
    "android-3-raid": ["raids/raid-page-board-and.png"],
    "android-4-gear": ["board/android-4-gear.png"],
    "android-5-activity": ["board/android-5-activity.png"],
    "android-6-drawer": ["board/android-6-drawer.png"],
    "android-7-lock": ["widgets/and-push-raid-posted.png", "widgets/and-raid4x2-in.png", "widgets/and-upgrade2x2.png"],
}


def phone(paths: list[str]) -> Image.Image:
    images = [Image.open(SHOTS / p).convert("RGB") for p in paths if (SHOTS / p).exists()]
    if not images:
        raise SystemExit(f"no render among {paths}")
    if len(images) == 1:
        first = images[0]
        return first.crop((0, 0, first.width, min(first.height, PHONE_HEIGHT)))
    width = max(i.width for i in images)
    sheet = Image.new("RGB", (width, sum(i.height for i in images) + GAP * (len(images) - 1)), GROUND)
    y = 0
    for image in images:
        sheet.paste(image, (0, y))
        y += image.height + GAP
    return sheet


def scaled(image: Image.Image, height: int) -> Image.Image:
    return image.resize((round(image.width * height / image.height), height), Image.LANCZOS)


def caption(image: Image.Image, text: str, x: int) -> None:
    """A small dark plate at the half's top-left corner with its name."""
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype(str(CAPTION_FONT), CAPTION_SIZE)
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    box = (x + CAPTION_PAD, CAPTION_PAD, x + CAPTION_PAD * 3 + right - left, CAPTION_PAD * 3 + bottom - top)
    draw.rectangle(box, fill=CAPTION_PLATE)
    draw.text((box[0] + CAPTION_PAD - left, box[1] + CAPTION_PAD - top), text, font=font, fill=CAPTION_INK)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for board, paths in SCREENS.items():
        render = phone(paths)
        render.save(OUT / f"{board}.png")
        left, right = scaled(render, SIDE_HEIGHT), scaled(Image.open(BOARDS / f"{board}.png").convert("RGB"), SIDE_HEIGHT)
        side = Image.new("RGB", (left.width + GAP + right.width, SIDE_HEIGHT), GROUND)
        side.paste(left, (0, 0))
        side.paste(right, (left.width + GAP, 0))
        caption(side, "build", 0)
        caption(side, "board", left.width + GAP)
        side.save(OUT / f"{board}-vs-board.png")
        print(OUT.relative_to(ROOT) / f"{board}.png")


if __name__ == "__main__":
    main()
