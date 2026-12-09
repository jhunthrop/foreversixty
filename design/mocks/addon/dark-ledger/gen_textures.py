"""design/mocks/addon/dark-ledger/gen_textures.py

The texture plan board: which ledger ornaments become addon textures, their power-of-two sizes and
bytes (32-bit uncompressed TGA, the format addon/ForeverSixty/media already ships and MANIFEST.json
guards), and how each one is sliced onto a backdrop, a three-slice or a nine-slice. Every preview is
drawn with the same classes the window boards use, so the plan and the mocks cannot drift apart.
"""
from dataclasses import dataclass

from gen import btn, page, write_glyph_css

TGA_HEADER = 18


@dataclass(frozen=True)
class Texture:
    path: str
    width: int
    height: int
    drawn: str
    mapping: str
    used: str

    @property
    def bytes(self) -> int:
        return self.width * self.height * 4 + TGA_HEADER


NEW = [
    Texture("ledger/grain.tga", 256, 256, "tiled, any size",
            "bgFile of every backdrop, SetHorizTile and SetVertTile; one near-white grain tinted per surface by "
            "SetVertexColor from tokens: chrome #2a1e15, panel #241a12, lead #3a2817, canvas #16110d",
            "window canvas, title bar, footer, plates, chip, talent strip, label plates"),
    Texture("ledger/tear-h.tga", 1024, 32, "740 x 16 (bar) + 740 x 16 (shadow)",
            "two textures under the title bar: rows 0 to 15 the torn rim (alpha is the tear), rows 16 to 31 its contact "
            "shadow; tex coords 0..0.7227 across, so the tear never stretches", "title bar bottom edge"),
    Texture("ledger/glow.tga", 256, 64, "plate width x 40 to 110",
            "SetBlendMode(\"ADD\") over a plate's top, the window head and the active tab; alpha from tokens",
            "candle glow: lead plate, plates, active tab"),
    Texture("ledger/rim-window.tga", 128, 16, "edgeSize 16",
            "BackdropTemplate edgeFile, the client's 8-cell strip (L, R, T, B, TL, TR, BL, BR, 16 px each): dark, pewter, dark",
            "the window frame"),
    Texture("ledger/rim-plate.tga", 64, 8, "edgeSize 8",
            "BackdropTemplate edgeFile, 8 cells of 8 px: the bevelled 1 px rim, light top, dark bottom",
            "plain plates and trays"),
    Texture("ledger/rim-ornate.tga", 128, 16, "edgeSize 16",
            "BackdropTemplate edgeFile, 8 cells of 16 px: the 2 px pewter border and the double gilt rule 4 px in",
            "the lead plate of each tab, Settings' first plate"),
    Texture("ledger/gilt-corner.tga", 64, 64, "26 x 26",
            "four textures at the lead plate's corners, mirrored by SetTexCoord (TR 1,0,0,1; BL 0,1,1,0; BR 1,1,0,0); "
            "64 px source for a 2.5x oversample", "lead plates"),
    Texture("ledger/buttons.tga", 256, 128, "24 or 20 high, any width",
            "atlas of 64 x 32 cells, three-slice each (cap 12 px, middle 40 px stretched, cap 12 px; caps drawn at 9 px): "
            "rows primary, secondary (a third row spare); columns normal, highlight, pushed, disabled, set as the Button's "
            "Normal, Highlight, Pushed and Disabled textures", "every button"),
    Texture("ledger/controls.tga", 256, 128, "see cells",
            "atlas: close 32 x 32 in four states; check off and on 32 x 32; switch track off and on 64 x 32 and knob "
            "32 x 32; inset field, segmented tray and raised segment as nine-slices of 32 x 32 (corners 8); meter track "
            "and fill three-slices of 64 x 16 (fill white, tinted the class colour); tab underline 64 x 8",
            "close, switches, checks, fields, paste and copy boxes, segmented, meters, tabs"),
    Texture("ledger/emblems.tga", 256, 128, "16 to 34",
            "atlas: the tier emblems S, A, B, C, D at 48 x 48 (row 1); the tier column metals S, A, B, C at 32 x 64, "
            "tiled down a column (row 2); the item socket rim as a nine-slice of 48 x 48 (corners 8)",
            "order badges (B, bronze), Set up steps, rotation order; item sockets; a later tier column"),
    Texture("ledger/seals.tga", 128, 32, "14 inline, 22 to 32 in frames",
            "atlas of 32 x 32: boost wax seals I, II, III; inline as |Tpath:14:14:0:0:128:32:l:r:0:32|t",
            "Supporter line, the guild-chat thanks line"),
    Texture("ledger/seal-lx.tga", 64, 64, "14 to 30",
            "plain texture, circular alpha", "title bar, minimap button, Settings, the doors on client frames"),
]

KEPT = [
    ("crests/*.tga + ring.tga", "128 x 128 each, 10 files", 655_540, "unchanged; ring tinted the class colour"),
    ("icons/*.tga", "32 x 32 each, 18 files", 74_052, "unchanged; tinted ink, gilt or green by SetVertexColor"),
    ("minimap.tga", "32 x 32", 4_140, "unchanged (the client's ring stays)"),
]
RETIRED = [("ground.tga", 262_162), ("band-me.tga", 131_090), ("band-builds.tga", 131_090), ("band-gear.tga", 131_090),
           ("band-rotation.tga", 131_090), ("band-cave.tga", 131_090), ("cave.tga", 131_090), ("filigree.tga", 16_402),
           ("seal.tga", 16_402)]


def kb(n: int) -> str:
    return f"{n / 1024:,.1f} KB"


def guides(w: int, h: int, x: list[int], y: list[int]) -> str:
    lines = "".join(f'<i style="position:absolute;top:0;bottom:0;left:{v}px;border-left:1px dashed rgba(127,200,255,.8)"></i>' for v in x)
    lines += "".join(f'<i style="position:absolute;left:0;right:0;top:{v}px;border-top:1px dashed rgba(127,200,255,.8)"></i>' for v in y)
    return f'<span style="position:absolute;inset:0;pointer-events:none">{lines}</span>'


def swatch(label: str, inner: str, note: str = "") -> str:
    return (f'<figure style="display:flex;flex-direction:column;gap:6px"><div class="sw">{inner}</div>'
            f'<figcaption class="s"><b class="st" style="color:var(--ink-1)">{label}</b>{"<br>" + note if note else ""}</figcaption></figure>')


def previews() -> str:
    grain = '<div style="width:128px;height:128px;background:var(--grain),#e9dcc6;filter:contrast(1.6)"></div>'
    tints = "".join(f'<div style="width:30px;height:30px;background:var(--grain),{c}" title="{c}"></div>'
                    for c in ("#2a1e15", "#241a12", "#3a2817", "#16110d"))
    tear = ('<div style="position:relative;width:512px;height:40px;background:#16110d"><div class="tbar-wrap" style="height:30px">'
            '<div class="tbar-rim"></div><div class="tbar"></div></div></div>')
    plain = (f'<div style="position:relative;width:64px;height:64px"><section class="pl" style="position:absolute;inset:0"></section>'
             f'{guides(64, 64, [8, 56], [8, 56])}</div>')
    ornate = (f'<div style="position:relative;width:96px;height:96px"><section class="pl lead" style="position:absolute;inset:0;padding:0">'
              '<i class="gc tl"></i><i class="gc tr"></i><i class="gc bl"></i><i class="gc br"></i></section>'
              f'{guides(96, 96, [16, 80], [16, 80])}</div>')
    corner = '<img src="vendor/ledger-corner.svg" style="width:64px;height:64px;display:block;background:#241a12">'
    cells = ""
    for kind in ("primary", "secondary"):
        cells += "".join(f'<span style="position:relative;width:72px;display:inline-flex;justify-content:center">'
                         f'{btn("Follow", kind, "xs", s)}</span>' for s in ("", "is-hover", "is-active", "is-disabled"))
        cells += "<br>"
    buttons = f'<div style="position:relative;line-height:34px;padding:4px">{cells}</div>'
    controls = ('<div class="ln" style="gap:10px;flex-wrap:wrap;width:300px">'
                + "".join(f'<span class="x {s}"><i></i></span>' for s in ("", "is-hover", "is-active", "is-focus"))
                + '<span class="check xs"></span><span class="check xs is-on"></span><span class="switch xs"></span><span class="switch xs is-on"></span>'
                + '<span class="input xs ph" style="width:90px">Paste</span><span class="seg xs"><span class="opt is-on">Going</span><span class="opt">Late</span></span>'
                + '<span class="meter sm" style="width:80px"><i style="width:60%;--c:#aad372"></i></span>'
                + '<span class="tabs sm"><span class="tab is-on">Me</span></span></div>')
    emblems = ('<div class="ln" style="gap:10px">' + "".join(f'<span class="boss metal-{m}" style="--b:40px"><b>{m.upper()}</b></span>'
                                                             for m in "sabcd") + '</div>'
               '<div class="ln" style="gap:10px;margin-top:10px">' + "".join(f'<span class="tiercell metal-{m}" style="width:32px;height:64px;padding-top:6px"></span>'
                                                                           for m in "sabc")
               + '<span class="ic q3" style="--s:40px;padding:3px;margin-left:10px"><img src="assets/icons/inv_weapon_bow_11.webp"></span></div>')
    seals = ('<div class="ln" style="gap:12px">' + "".join(f'<img src="assets/art/boost-{n}-tiny-32.webp" style="width:32px;height:32px">' for n in (1, 2, 3))
             + '<img src="assets/art/seal.webp" style="width:64px;height:64px;margin-left:16px"></div>')
    glow = ('<div style="width:256px;height:64px;background:radial-gradient(60% 100% at 50% 0,rgba(255,190,110,.55),transparent 75%),#111"></div>')
    return ('<div class="cols" style="flex-wrap:wrap;gap:26px 34px;align-items:flex-start;width:1320px">'
            + swatch("grain.tga, 256 x 256", f'<div class="ln" style="gap:10px;align-items:flex-start">{grain}<div class="stack" style="gap:6px">{tints}</div></div>',
                     "shown at 1:2; the four tints are the same file")
            + swatch("tear-h.tga, 1024 x 32", tear, "the rim and its shadow, shown on 512 px")
            + swatch("glow.tga, 256 x 64", glow, "additive")
            + swatch("rim-plate.tga as a nine-slice", plain, "edgeSize 8: corners, edges, tiled grain centre")
            + swatch("rim-ornate.tga + gilt-corner.tga", ornate, "edgeSize 16, corners 26 px")
            + swatch("gilt-corner.tga, 64 x 64", corner)
            + swatch("buttons.tga, 256 x 128", buttons, "rows primary, secondary (a third row spare); columns normal, highlight, pushed, disabled")
            + swatch("controls.tga, 256 x 128", controls)
            + swatch("emblems.tga, 256 x 128", emblems, "B is drawn now (order badges); S, A, C, D and the column metals wait for a tier column no frame has yet")
            + swatch("seals.tga 128 x 32, seal-lx.tga 64 x 64", seals)
            + '</div>')


def table() -> str:
    rows = "".join(f'<div class="r" style="grid-template-columns:170px 80px 78px 150px 1fr 230px;align-items:start;padding-top:4px;padding-bottom:4px">'
                   f'<span class="st">{t.path}</span><span class="num">{t.width} x {t.height}</span><span class="num m">{kb(t.bytes)}</span>'
                   f'<span class="m">{t.drawn}</span><span>{t.mapping}</span><span class="m">{t.used}</span></div>' for t in NEW)
    new_total = sum(t.bytes for t in NEW)
    kept_total = sum(k[2] for k in KEPT)
    retired_total = sum(r[1] for r in RETIRED)
    head = ('<div class="r hd" style="grid-template-columns:170px 80px 78px 150px 1fr 230px"><span>File, media/</span>'
            '<span class="num">Size</span><span class="num">Bytes</span><span>Drawn at</span><span>Slices and API</span><span>Used by</span></div>')
    kept = "".join(f'<div class="r" style="grid-template-columns:170px 160px 78px 1fr"><span>{a}</span><span class="m">{b}</span>'
                   f'<span class="num m">{kb(c)}</span><span class="m">{d}</span></div>' for a, b, c, d in KEPT)
    retired = ", ".join(r[0] for r in RETIRED)
    totals = (f'<div class="ln" style="gap:24px;margin-top:10px"><span>New: <b>{kb(new_total)}</b></span>'
              f'<span>Kept: <b>{kb(kept_total)}</b></span><span class="down">Retired: {kb(retired_total)}</span>'
              f'<span>media/ without fonts: <b>{kb(new_total + kept_total)}</b>, under the 2.2 MB guard</span></div>')
    rules = ('<ul class="m" style="margin:10px 0 0 16px;line-height:17px">'
             '<li>Every file is 32-bit uncompressed TGA, both sides a power of two, written by web/scripts/gen-addon-icons.mjs from '
             'vendor/ledger.css and ledger-corner.svg, listed in media/MANIFEST.json; the guard tests stay as they are. No BLP: the '
             'client reads TGA, and BLP would need a second encoder for under 1 MB.</li>'
             '<li>Flat fills, hairlines and row states use SetColorTexture and SetGradient with token colours, never a file: '
             'row hover #3a2a1d with gilt rules at 30%, the own row #4a1d14 to #3d1a12 with a 3 px #b0402a edge, plate rules '
             'rgba(216,178,90,.32).</li>'
             '<li>Backdrops use the client\'s BackdropTemplate (bgFile grain.tga tiled, edgeFile a rim strip). Three- and '
             'nine-slices use one Theme.slice helper that places 3 or 9 textures from an atlas cell with SetTexCoord.</li>'
             f'<li>Retired with the blue-teal brand: {retired}.</li></ul>')
    return f'<div class="rows" style="width:1320px">{head}{rows}</div>{totals}<div class="rows" style="width:820px;margin-top:14px">{kept}</div>{rules}'


def board_textures() -> None:
    content = (f'<section class="pl" style="padding:12px 14px;margin-bottom:18px">{previews()}</section>'
               f'<section class="pl" style="padding:12px 14px">{table()}</section>')
    page("10-texture-plan", "Texture plan",
         "Which ledger ornaments become textures in media/ledger/, their sizes, and how the slices map to backdrops and "
         "nine-slices. Previews are drawn from the same sheet as the window boards (shown at 2x).", content)


if __name__ == "__main__":
    write_glyph_css()
    board_textures()
