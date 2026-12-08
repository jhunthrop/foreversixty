"""F's silk bookmark ribbons and the two content variants under review (owner 2026-12-08).

- Ribbons (every F view): the nav's active door and the player's tier row wear an oxblood silk ribbon
  with a lengthwise sheen, a fine weave, darker stitched hems and a V-cut tail. The nav ribbon runs past
  the torn edge onto the dark view (the review script measures the tear, see review.SCRIPT); the row
  ribbon comes out from under the tier panel's left edge onto the desk.
- F-lit (data-lit): a near-black umber desk under a warm lamp from the top-left, lighter top-lit panels
  with a gilt hairline and a tighter, deeper shadow, panel text one step brighter.
- F-paper (data-lit=paper): F-lit plus parchment inside the content: the table header strip, tier index
  tabs out of the panel's left edge, the hero's spec nameplate and the BiS doll's title plate.
"""
from f_content import svg_url

F = "html[data-f]"
LIT = "html[data-f][data-lit]"
PAPER = 'html[data-f][data-lit="paper"]'
RIBBON = "#9e2a1e"
INK = "#2a1c10"
INK_SOFT = "#4a3826"

# The row ribbon: a fixed 34 x 40 piece (the band 28 tall), V tail on the left, its right end in shadow
# where it goes under the panel; the SVG carries its own soft cast shadow.
ROW_RIBBON_SVG = (
    "<svg xmlns='http://www.w3.org/2000/svg' width='34' height='40' viewBox='0 0 34 40'><defs>"
    "<linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23000' stop-opacity='.16'/>"
    "<stop offset='.22' stop-color='%23ffd6c4' stop-opacity='0'/><stop offset='.42' stop-color='%23ffd6c4' stop-opacity='.2'/>"
    "<stop offset='.6' stop-color='%23ffd6c4' stop-opacity='.04'/><stop offset='1' stop-color='%23000' stop-opacity='.18'/></linearGradient>"
    "<linearGradient id='f' x1='0' y1='0' x2='1' y2='0'><stop offset='.62' stop-color='%23140803' stop-opacity='0'/>"
    "<stop offset='.9' stop-color='%23140803' stop-opacity='.42'/><stop offset='1' stop-color='%23140803' stop-opacity='.7'/></linearGradient>"
    "<pattern id='w' width='4' height='2' patternUnits='userSpaceOnUse'><rect width='4' height='.8' fill='%23fff' opacity='.06'/></pattern>"
    "<filter id='d' x='-20%' y='-30%' width='140%' height='170%'><feDropShadow dx='0' dy='2' stdDeviation='1.5' "
    "flood-color='%23090402' flood-opacity='.75'/></filter>"
    "<clipPath id='c'><path d='M2 6H34V34H2L10 20Z'/></clipPath></defs>"
    f"<path d='M2 6H34V34H2L10 20Z' fill='%23{RIBBON[1:]}' filter='url(%23d)'/>"
    "<g clip-path='url(%23c)'><rect width='34' height='40' fill='url(%23w)'/><rect y='6' width='34' height='28' fill='url(%23s)'/>"
    "<rect y='6' width='34' height='3.5' fill='%23000' opacity='.2'/><rect y='30.5' width='34' height='3.5' fill='%23000' opacity='.2'/>"
    "<path d='M0 8.2H34M0 31.8H34' stroke='%233a0c06' stroke-opacity='.75' stroke-width='.9' stroke-dasharray='2.4 1.6'/>"
    "<path d='M0 9.9H34M0 30.1H34' stroke='%23ffd8c8' stroke-opacity='.14' stroke-width='.6'/>"
    "<rect width='34' height='40' fill='url(%23f)'/></g></svg>"
)

SILK = (
    # stitched hems: a dark dashed thread 2 px in from each long edge, a faint light fold inside it
    "repeating-linear-gradient(90deg, rgb(58 12 6 / .75) 0 3px, transparent 3px 5px) 0 3px / 100% 1px no-repeat,"
    "repeating-linear-gradient(90deg, rgb(58 12 6 / .75) 0 3px, transparent 3px 5px) 0 calc(100% - 4px) / 100% 1px no-repeat,"
    "linear-gradient(transparent 5px, rgb(255 216 200 / .14) 5px 6px, transparent 6px calc(100% - 6px), rgb(255 216 200 / .14) calc(100% - 6px) calc(100% - 5px), transparent 0),"
    "linear-gradient(rgb(0 0 0 / .2) 0 5px, transparent 5px calc(100% - 5px), rgb(0 0 0 / .2) 0),"
    # the weave: fine lengthwise lines; the sheen: a soft light band along the length
    "repeating-linear-gradient(rgb(255 240 230 / .035) 0 1px, transparent 1px 2px, rgb(0 0 0 / .035) 2px 3px),"
    "linear-gradient(rgb(0 0 0 / .12), rgb(255 214 196 / 0) 20%, rgb(255 214 196 / .15) 42%, rgb(255 214 196 / .04) 60%, rgb(0 0 0 / .14)),"
    f"{RIBBON}"
)

# Where the nav ribbon crosses the tear (--tear, from the door's left edge): a lit crown on the paper's
# edge, a crease, then the tail lying lower on the desk in the page's shadow.
FOLD = (
    "linear-gradient(90deg, transparent calc(var(--tear) + 4px), rgb(255 226 206 / .22) calc(var(--tear) + 8px),"
    " rgb(24 6 2 / .6) calc(var(--tear) + 11px), rgb(24 6 2 / .3) calc(var(--tear) + 15px), rgb(24 6 2 / .24) 100%),"
)

RIBBON_CSS = f"""
/* ===== Silk bookmark ribbons (lit_content.py) ===== */
{F} .side .door[aria-current], {F} .side .door[aria-current]:hover {{
  color: #fbf3e2; text-shadow: 0 1px 1px rgb(40 8 4 / .6);
  filter: drop-shadow(0 1.5px 1px rgb(30 10 4 / .45)) drop-shadow(0 3px 4px rgb(30 10 4 / .25));
}}
{F} .side .door[aria-current]::before {{
  top: 4px; bottom: 4px; left: -10px; right: 10px;
  background: {SILK}; box-shadow: none;
  clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 50%, 100% 100%, 0 100%);
}}
/* Past the tear: the tail runs 16 px onto the dark view (the review script sets --tear and data-tail). */
{F} .side .door[aria-current][data-tail]::before {{ right: auto; width: calc(var(--tear) + 26px); background: {FOLD} {SILK}; }}

/* The player's row: the ribbon comes out from under the panel's left edge (--row-out, the row's inset
   in its panel, set by the review script) and lies on the desk; the panel lets it show. */
{F} .ui-surface:has(.ui-rank-row[aria-current=true]) {{ overflow: visible; }}
{F} .ui-rank-row[aria-current=true] {{ background: rgb(158 42 30 / .12); }}
{F} .ui-rank-row[aria-current=true]::before {{
  content: ''; position: absolute; z-index: 1; top: 50%; margin-top: -20px; height: 40px; width: 34px;
  left: calc(-1 * var(--row-out, 79px) - 32px); right: auto; clip-path: none; box-shadow: none;
  background: {svg_url(ROW_RIBBON_SVG)} 0 0 / 34px 40px no-repeat;
}}
"""

LIT_CSS = f"""
/* ===== F-lit: separate the values ===== */
{LIT} {{
  --d-leather:
    radial-gradient(ellipse 70% 80% at 24% 0%, rgb(255 186 118 / .15), rgb(255 170 100 / .06) 45%, transparent 80%),
    radial-gradient(ellipse 130% 120% at 35% 20%, transparent 50%, rgb(0 0 0 / .55) 100%),
    linear-gradient(rgb(10 6 4 / .8), rgb(10 6 4 / .8)),
    var(--real-desk) 0 0 / 384px 384px, #1a120c;
  --f-hi: rgb(255 226 180 / .16);
  --color-text: #efe9e0;
  --color-muted-card: #cfc5b6;
}}
{LIT} .ui-surface {{
  border-color: #050302;
  background:
    linear-gradient(rgb(255 226 184 / .1), rgb(255 226 184 / 0) 44px),
    var(--real-panel) 0 0 / 384px 384px, var(--f-panel);
  box-shadow:
    inset 0 0 0 1px rgb(216 178 90 / .42), inset 0 2px 0 rgb(255 230 190 / .1),
    inset 0 -2px 3px rgb(0 0 0 / .4),
    0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6), 0 12px 22px rgb(0 0 0 / .5);
}}
{LIT} .f-fleuron {{ background: rgb(66 49 36); }}
{LIT} .ui-rr-gap {{ color: #d8cebf; }}
{LIT} .f-hero-standing {{ color: #efe9e0; }}
{LIT} .f-hero-stats dt {{ color: #d0c5b4; }}
{LIT} :is(.text-muted, .ui-facts-cell.text-muted) {{ color: #cfc5b6; }}
{LIT} .ui-rr-fig-value, {LIT} .ui-facts-cell.text-strong {{ color: #fffaf0; }}
"""

PARCHMENT = "var(--real-paper, none) 0 0 / 512px 512px, #e8dcc2"

PAPER_CSS = f"""
/* ===== F-paper: parchment inside the content ===== */
/* The table header: a parchment strip with ink labels. */
{PAPER} .ui-rank-heads {{
  background: {PARCHMENT}; border-bottom: 0; border-radius: 2px; margin-bottom: 6px;
  box-shadow: inset 0 0 0 1px rgb(90 60 30 / .3), 0 1px 1px rgb(0 0 0 / .7), 0 3px 5px rgb(0 0 0 / .35);
}}
{PAPER} .ui-rank-heads > * {{ color: {INK_SOFT} !important; }}
/* The tier letters: parchment index tabs out of the panel's left edge, a metal edge for the tier. */
{PAPER} .ui-surface:has(.ui-rank-list) {{ overflow: visible; }}
{PAPER} .ui-rank-group-head {{ border-left: 0; background: none; }}
{PAPER} .ui-rank-list[data-compact] .ui-rg-letter {{
  position: relative; z-index: 4; left: -30px; width: 50px; height: 40px; padding: 2px 0 0 10px; justify-content: center;
  color: {INK}; background: {PARCHMENT}; border: 0; border-left: 5px solid var(--metal); border-radius: 4px 2px 2px 4px;
  box-shadow: inset 0 0 0 1px rgb(90 60 30 / .25), 0 1px 1px rgb(0 0 0 / .7), 2px 3px 6px rgb(0 0 0 / .45);
}}
/* The hero's spec name on a small parchment nameplate, in ink. */
{PAPER} .f-hero-name {{
  display: inline-block; padding: 3px 14px 5px; color: {INK} !important; background: {PARCHMENT}; border-radius: 2px;
  box-shadow: inset 0 0 0 1px rgb(90 60 30 / .3), 0 1px 1px rgb(0 0 0 / .7), 0 3px 6px rgb(0 0 0 / .4);
}}
/* BiS: the doll's title bar becomes the same nameplate. */
{PAPER} .pdf-title {{
  background: {PARCHMENT}; border-radius: 2px;
  box-shadow: inset 0 0 0 1px rgb(90 60 30 / .3), 0 1px 1px rgb(0 0 0 / .7), 0 3px 6px rgb(0 0 0 / .4);
}}
{PAPER} .pdf-title :is(.pdf-title-text, .pdf-meta, .pdf-figure, .pdf-figure small) {{ color: {INK} !important; text-shadow: none !important; }}
{PAPER} .pdf-title .pdf-meta {{ color: {INK_SOFT} !important; }}
"""


def lit_css() -> str:
    return RIBBON_CSS + LIT_CSS + PAPER_CSS
