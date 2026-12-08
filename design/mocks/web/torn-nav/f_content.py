"""Direction F (owner 2026-12-08): E's frame with a material main-content system.

The page is a sheet on a tooled-leather desk, so the content is made of that world: top-lit leather
panels with a blind-tooled double rule and a real shadow, tier bands with metal drop caps, engraved
bar troughs, a red-leather bookmark on the player's own row, a hero for the player's spec, tabs and a
faction toggle split under an ornamental rule. F is E plus `data-f` on <html>; every rule here is
scoped to `html[data-f]`, so E and the earlier directions do not change.
"""
import re
from dataclasses import dataclass

# Flat metal colours for the tier drop caps (no sheen): gilt, silver, bronze, iron.
METALS = {"S": "#d8b25a", "A": "#c4c8cc", "B": "#c38b55", "C": "#9a948c", "D": "#9a948c", "E": "#9a948c"}


@dataclass(frozen=True)
class RankRow:
    group: str
    rank: int
    key: str
    name: str
    dps: str
    gap: str
    current: bool


ROW_RE = re.compile(
    r'<li class="ui-rank-row[^"]*" data-rank-key="(?P<key>[^"]+)"[^>]*?(?P<cur>aria-current="true")?>'
    r'.*?data-testid="rank-rank">(?P<rank>\d+)<.*?data-testid="tier-spec-link">(?P<name>[^<]+)<'
    r'.*?data-testid="tier-number">(?P<dps>[^<]+)<.*?data-testid="rank-gap">(?P<gap>[^<]+)<',
    re.S,
)


def faction_rows(doc: str, faction: str) -> list[RankRow]:
    """The rendered rows of one faction's damage list, with their tier group."""
    start = doc.find(f'data-testid="tier-faction-panel-{faction}"')
    if start < 0:
        raise SystemExit(f"tier panel for {faction} not found in the capture")
    end = doc.find('data-testid="tier-faction-panel-', start + 10)
    panel = doc[start : end if end > 0 else len(doc)]
    groups = [(m.start(), m.group(1)) for m in re.finditer(r'class="ui-rank-group" data-group="([A-Z])"', panel)]
    rows = []
    for m in ROW_RE.finditer(panel):
        group = [g for pos, g in groups if pos < m.start()][-1]
        rows.append(
            RankRow(group, int(m.group("rank")), m.group("key"), m.group("name").strip(),
                    m.group("dps"), m.group("gap"), m.group("cur") is not None)
        )
    if not rows:
        raise SystemExit(f"no rows parsed for {faction}")
    return rows


def number(text: str) -> float:
    return float(text.replace(",", "").replace("−", "-"))


def hero(rows: list[RankRow], faction: str) -> str:
    """The player's spec as the page's hero, from numbers the page already renders."""
    me = next((r for r in rows if r.current), None)
    if me is None:
        raise SystemExit("no current spec row in the capture")
    top = rows[0]
    cls, top_cls = me.key.split("/")[0], top.key.split("/")[0]
    behind = number(top.dps) - number(me.dps)
    gap = "best" if me.rank == 1 else f"{me.gap} · {behind:,.1f} DPS"
    return (
        '<div class="f-hero f-only">'
        f'<img class="crest f-hero-crest" src="assets/icons/hd/crests/{cls}.webp" width="72" height="72" alt="" '
        f'style="--c: var(--color-class-{cls});">'
        '<div class="f-hero-id">'
        f'<h2 class="f-hero-name" style="color: var(--color-class-{cls});">{me.name}</h2>'
        f'<p class="f-hero-standing"><span class="f-cap" data-group="{me.group}">{me.group}</span>'
        f'<span>#{me.rank} of {len(rows)} {faction_label(faction)} damage specs</span></p></div>'
        '<dl class="f-hero-stats">'
        f'<div><dt>DPS</dt><dd class="f-hero-big">{me.dps}</dd></div>'
        f'<div><dt>Gap to #1</dt><dd>{gap}</dd></div>'
        f'<div><dt>#1</dt><dd style="color: var(--color-class-{top_cls});">{top.name}</dd></div></dl>'
        '<div class="f-hero-actions"><a class="f-btn f-btn-primary" href="#">Best in slot</a>'
        '<a class="f-btn" href="#">Guide</a></div></div>'
    )


FACTIONS = ("alliance", "horde")


def faction_label(faction: str) -> str:
    """The one faction label: the ringed faction crest always sits with the name (owner rule 2026-12-08)."""
    if faction not in FACTIONS:
        raise SystemExit(f"unknown faction: {faction}")
    return (
        f'<span class="f-faction" data-f-faction="{faction}">'
        f'<img class="f-only f-faction-crest" src="assets/icons/hd/faction/{faction}-logo-64.webp" '
        f'width="24" height="24" alt="" style="--c: var(--color-{faction});">'
        f"<span>{faction.capitalize()}</span></span>"
    )


def label_faction_toggles(doc: str) -> str:
    """Every Alliance/Horde toggle, on any page, carries the shared label."""
    for faction in FACTIONS:
        doc, n = re.subn(
            rf'(data-testid="control-faction-{faction}">.*?)<span>{faction.capitalize()}</span>',
            lambda m, f=faction: m.group(1) + faction_label(f),
            doc,
            flags=re.S,
        )
        if n == 0:
            raise SystemExit(f"faction toggle for {faction} not found in the capture")
    return doc


CHECKED_FACTION_RE = re.compile(r'aria-checked="true"[^>]*data-value="(alliance|horde)"')
SUMMARY_RE = re.compile(r'(class="min-w-0 truncate">)([^<]*\b(?:Alliance|Horde)\b[^<]*)<')


def label_faction_summary(doc: str) -> str:
    """The phone control bar's summary line names the faction too: the checked one, with its label.
    (The captured line is server text from before the faction was picked, so it is matched to the toggle.)"""
    checked = CHECKED_FACTION_RE.search(doc)
    if checked is None:
        raise SystemExit("no checked faction in the capture")

    def relabel(m: re.Match) -> str:
        text = re.sub(r"\b(?:Alliance|Horde)\b", "\0", m.group(2))
        head, _, tail = text.partition("\0")
        return f"{m.group(1)}{head}{faction_label(checked.group(1))}{tail}<"

    return SUMMARY_RE.sub(relabel, doc)


def f_markup(doc: str, used: set[str], tier_page: bool) -> str:
    """F's additions, inert outside F: shared faction labels everywhere, the hero on the tier page."""
    used.update(f"icons/hd/faction/{f}-logo-64.webp" for f in FACTIONS)
    doc = label_faction_summary(label_faction_toggles(doc))
    if not tier_page:
        return doc
    checked = CHECKED_FACTION_RE.search(doc)
    if checked is None:
        raise SystemExit("no checked faction on the tier page")
    faction = checked.group(1)
    rows = faction_rows(doc, faction)
    doc, n = re.subn(r'(<div class="tier-card-body")', FLEURON + hero(rows, faction) + r"\1", doc, count=1)
    if n == 0:
        raise SystemExit("spec card body not found")
    return doc


BOOKPLATE_SVG = (
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'>"
    "<path d='{d}' stroke='rgb(255,226,180)' stroke-opacity='.12' transform='translate(0 1)'/>"
    "<path d='{d}' stroke='black' stroke-opacity='.6'/></svg>"
)
# The rule's rectangle with concave quarter-circle notches (radius 14) at its four corners.
BOOKPLATE_PATH = (
    "M14 .5H50A14 14 0 0 0 63.5 14V50A14 14 0 0 0 50 63.5H14A14 14 0 0 0 .5 50V14A14 14 0 0 0 14 .5Z"
)

FLEURON = (
    '<svg class="f-fleuron f-only" viewBox="0 0 46 14" fill="currentColor" aria-hidden="true">'
    '<path d="M23 2.2 27.6 7 23 11.8 18.4 7Z"/>'
    '<path d="M17.2 7C14.6 3.4 9.6 3 6.6 6.2c2.4-1.2 5.8-1.2 8.6.8-2.8 2-6.2 2-8.6.8C9.6 11 14.6 10.6 17.2 7Z"/>'
    '<path d="M28.8 7c2.6-3.6 7.6-4 10.6-.8-2.4-1.2-5.8-1.2-8.6.8 2.8 2 6.2 2 8.6.8-3 3.2-8 2.8-10.6-.8Z"/>'
    '<circle cx="3.6" cy="7" r="1.5"/><circle cx="42.4" cy="7" r="1.5"/></svg>'
)


# F2: the same rule on a rounded corner, with a dotted stitch 4 px inside it.
TOOLING_SVG = (
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'>"
    "<rect x='.5' y='1.5' width='63' height='62' rx='6' stroke='rgb(255,226,180)' stroke-opacity='.12'/>"
    "<rect x='.5' y='.5' width='63' height='63' rx='6' stroke='black' stroke-opacity='.6'/>"
    "<rect x='4.5' y='4.5' width='55' height='55' rx='3' stroke='rgb(222,190,140)' stroke-opacity='.4'"
    " stroke-dasharray='1.5 2' stroke-linecap='round'/></svg>"
)


def svg_url(svg: str) -> str:
    return 'url("data:image/svg+xml;utf8,' + svg + '")'


def bookplate() -> str:
    return svg_url(BOOKPLATE_SVG.replace("{d}", BOOKPLATE_PATH))


def metal_rules() -> str:
    return "\n".join(
        f"html[data-f] [data-group={g}] {{ --metal: {c}; }}" for g, c in METALS.items()
    )


LEATHER_GRAIN = (
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'>"
    "<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.75 .55' numOctaves='3' seed='4' "
    "stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .75  .34 0 0 0 -.16'/>"
    "</filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")"
)

CSS = r"""
/* ===== F: the main content as objects of the book's world. ===== */
.f-only { display: none; }
html[data-f] {
  --f-panel: #2b1d13;
  --f-panel-lit: rgb(255 228 186 / .055);
  --f-groove: rgb(0 0 0 / .55);
  --f-hi: rgb(255 226 180 / .11);
  --f-rule-row: rgb(0 0 0 / .32);
  --f-rule-row-hi: rgb(255 226 180 / .045);
  --f-ribbon: #9e2a1e;
  --color-selected: rgb(158 42 30 / .16);
  --color-muted-card: #b5ab9e;  /* AA on the lit, grained leather (the card grey falls to 3.4:1 there) */
}
__METALS__

/* Panels: a turned leather pad, top-lit with a fine grain, a soft 9 px radius and a rolled edge
   (light along the top, shadow along the bottom), sitting on the desk with a real shadow. */
html[data-f] .ui-surface {
  border: 1px solid #0b0603; border-radius: 9px; overflow: hidden;
  background: linear-gradient(var(--f-panel-lit), transparent 140px), __GRAIN__, var(--f-panel);
  box-shadow:
    inset 0 1px 0 rgb(255 226 180 / .13), inset 0 2px 4px rgb(255 226 180 / .04),
    inset 0 -2px 3px rgb(0 0 0 / .45), inset 0 0 0 1px rgb(0 0 0 / .35),
    0 3px 4px rgb(0 0 0 / .4), 0 10px 26px rgb(0 0 0 / .42);
}
/* F, bookplate: one tooled rule (a dark groove with its highlight) with scooped quarter-circle
   corners, drawn as an SVG nine-slice so the notches stay crisp at any density. */
html[data-f] .ui-surface::after {
  inset: 6px; border: 20px solid transparent; border-radius: 0; box-shadow: none; outline: 0;
  border-image: __BOOKPLATE__ 20 / 20px stretch;
}
/* F2, rounded tooling: the rule follows a rounded corner, with a fine stitch 4 px inside it. */
html[data-f][data-frame=f2] .ui-surface::after {
  border-image: __TOOLING__ 20 / 20px round;
}
/* The hero keeps one ornament: a fleuron centred on its top rule (F only). */
html[data-f] .e-lead .ui-frame-corner.e-only { display: none; }
html[data-f] .f-fleuron {
  position: absolute; z-index: 3; top: 1px; left: 50%; width: 46px; height: 14px; margin-left: -23px;
  padding: 0 6px; box-sizing: content-box; color: rgb(232 205 150 / .78); background: rgb(60 45 33);
}
html[data-f][data-frame=f2] .f-fleuron { display: none; }
html[data-f] .ui-section-box, html[data-f] .ui-plate { padding-left: 14px; padding-right: 14px; }

/* The hero: the player's spec, framed with the site's corner ornaments (the one ornamented panel). */
html[data-f] .f-hero {
  display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 22px;
}
html[data-f] .f-only { display: revert; }
html[data-f] .f-hero.f-only { display: grid; }
html[data-f] .e-lead .tier-card-body { display: none; }
html[data-f] .e-lead { padding: 22px 40px; }
html[data-f] .f-hero-crest { width: 72px; height: 72px; }
html[data-f] .f-hero-name { margin: 0; font: 400 28px/32px var(--font-title); letter-spacing: -.01em; }
html[data-f] .f-hero-standing { margin: 6px 0 0; display: flex; align-items: center; gap: 10px; font: 600 14px/20px var(--font-body); color: #e2dcd3; }
html[data-f] .f-hero-stats { display: flex; gap: 30px; margin: 0; padding: 0 26px; border-left: 1px solid var(--f-groove); box-shadow: -1px 0 0 var(--f-hi); }
html[data-f] .f-hero-stats dt { font: 600 12px/16px var(--font-body); color: #b9ad9c; }
html[data-f] .f-hero-stats dd { margin: 4px 0 0; font: 600 15px/22px var(--font-body); color: var(--color-strong); font-variant-numeric: tabular-nums; white-space: nowrap; }
html[data-f] .f-hero-stats .f-hero-big { font: 700 24px/22px var(--font-body); }
html[data-f] .f-hero-actions { display: flex; gap: 10px; }
html[data-f] .f-btn {
  display: inline-flex; align-items: center; height: 40px; padding: 0 18px; border-radius: 3px;
  font: 600 15px var(--font-body); color: var(--color-gold); text-decoration: none;
  border: 1px solid rgb(216 178 90 / .55); background: rgb(0 0 0 / .18);
  box-shadow: inset 0 1px 0 var(--f-hi);
}
html[data-f] .f-btn:hover { background: rgb(255 226 180 / .06); color: var(--color-gold-hover); }
/* The site's blue buttons (All sources and any other bg-blue control) take the secondary leather button. */
html[data-f] :is(.ui-filter-pop-button, .bg-blue) {
  background: rgb(0 0 0 / .18); border: 1px solid rgb(216 178 90 / .55); color: var(--color-gold);
  box-shadow: inset 0 1px 0 var(--f-hi); border-radius: 3px;
}
html[data-f] :is(.ui-filter-pop-button, .bg-blue) :is(*, svg) { color: inherit !important; }
html[data-f] :is(.ui-filter-pop-button, .bg-blue):hover { background: rgb(255 226 180 / .06); color: var(--color-gold-hover); filter: none; }
html[data-f] .f-btn-primary { color: #f7eedb; border-color: #5e1710; background: var(--f-ribbon); box-shadow: inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .5); }
html[data-f] .f-btn-primary:hover { color: #fff; background: #b0321f; }

/* Drop caps: the tier letter in a small engraved metal plate, flat colour plus an inner line. */
html[data-f] .f-cap, html[data-f] .ui-rank-list[data-compact] .ui-rg-letter {
  display: inline-grid; place-items: center; box-sizing: border-box;
  color: var(--metal); font-family: var(--font-title); font-weight: 400;
  border: 1px solid var(--metal); border-radius: 2px; background: rgb(0 0 0 / .3);
  box-shadow: inset 0 0 0 2px rgb(0 0 0 / .45), inset 0 0 0 3px color-mix(in srgb, var(--metal) 45%, transparent);
}
html[data-f] .f-cap { width: 28px; height: 28px; font-size: 20px; line-height: 1; }
html[data-f] .ui-rank-list[data-compact] .ui-rg-letter > * { color: inherit; }
html[data-f] .ui-rank-list[data-compact] .ui-rg-letter { width: 46px; height: 46px; font-size: 32px; line-height: 1; padding-top: 2px; }
html[data-f] .ui-rank-group-head { border-left: 3px solid var(--metal); background: color-mix(in srgb, var(--metal) 7%, transparent); padding-top: 10px; }
html[data-f] .ui-rank-group { border-top: 2px solid rgb(0 0 0 / .6); box-shadow: inset 0 1px 0 var(--f-hi); }
html[data-f] .ui-rank-group:first-child { border-top: 0; box-shadow: none; }

/* Rows: faint ink rules with a pressed highlight, a quiet alternate tone, a lifted hover. */
html[data-f] .ui-rank-row { border-bottom: 1px solid var(--f-rule-row); box-shadow: 0 1px 0 var(--f-rule-row-hi); }
html[data-f] .ui-rank-group-rows > .ui-rank-row:nth-child(even) { background: rgb(255 226 180 / .022); }
html[data-f] .ui-rank-row:hover { background: rgb(255 226 180 / .06); }
html[data-f] .ui-rank-heads { border-bottom: 1px solid var(--f-rule-row); }
/* The player's own row wears the silk ribbon (lit_content.py). */
html[data-f] .ui-rank-row[aria-current=true] .ui-rr-rank { color: #f3eee2; }

/* Bars: an engraved trough, the class colour filled with a top highlight and a clear end cap. */
html[data-f] .ui-rr-bar .ui-meter {
  height: 10px; border-radius: 2px; background: #110a05;
  box-shadow: inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 var(--f-hi);
}
html[data-f] .ui-rr-bar .ui-meter > i {
  border-radius: 1px; background: color-mix(in srgb, var(--rr-tone) 66%, #1a110a);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .22), inset -2px 0 0 color-mix(in srgb, var(--rr-tone) 85%, #fff);
}
html[data-f] .ui-rr-fig-value { font-weight: 700; font-variant-numeric: tabular-nums; }
html[data-f] .ui-rr-gap { font-weight: 400; color: #bdb3a6; font-variant-numeric: tabular-nums; }

/* Header: the role tabs and the faction toggle split, an ornamental rule under them. */
html[data-f] .ui-cbar { border-bottom: 0; }
html[data-f] .ui-cbar::after {
  content: ''; position: absolute; left: 48px; right: 48px; bottom: 0; height: 9px;
  background:
    linear-gradient(rgb(214 186 140 / .3), rgb(214 186 140 / .3)) left center / calc(50% - 12px) 1px no-repeat,
    linear-gradient(rgb(214 186 140 / .3), rgb(214 186 140 / .3)) right center / calc(50% - 12px) 1px no-repeat;
}
html[data-f] .ui-cbar::before {
  display: block; z-index: 1; content: ''; position: absolute; left: 50%; bottom: 1px; width: 7px; height: 7px; margin-left: -4px;
  transform: rotate(45deg); border: 1px solid rgb(214 186 140 / .55); background: #2f2116;
}
html[data-f] .ui-band-end:not(.ui-cbar) { border-bottom: 0; }
html[data-f] .ui-cbar-groups { width: 100%; }
html[data-f] .ui-cbar-group:last-child { margin-left: auto; }
html[data-f] [data-param=faction] {
  gap: 0; padding: 3px; border: 1px solid var(--f-groove); border-radius: 22px; background: rgb(0 0 0 / .22);
  box-shadow: 0 1px 0 var(--f-hi), inset 0 1px 2px rgb(0 0 0 / .5);
}
html[data-f] [data-param=faction] .ui-seg-item { height: 34px; border-radius: 18px; padding: 0 14px 0 6px; box-shadow: none; gap: 8px; }
html[data-f] [data-param=faction] .ui-seg-item[aria-checked=true] { background: #3a2819; color: #f3eee2; box-shadow: inset 0 1px 0 var(--f-hi), 0 1px 2px rgb(0 0 0 / .5); }
html[data-f] .f-faction-crest {
  display: inline-block; width: 24px; height: 24px; padding: 3px; box-sizing: border-box; border-radius: 999px;
  background: color-mix(in srgb, var(--c) 14%, #120b06); box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 55%, transparent);
}
html[data-f] [data-param=faction] .ui-seg-item[aria-checked=false] .f-faction-crest { opacity: .7; }

/* Boost, option A (default): the wax seal pressed straight onto the page, "Boost" in oxblood ink
   beside it, a thin ink rule round both so it reads as a control. */
html[data-f] .tb-boost, html[data-f] .tb-boost:hover, html[data-f] .tb-boost[aria-expanded=true] {
  position: relative; height: 40px; gap: 8px; padding: 0 12px 0 5px; margin-right: 6px; border-radius: 4px;
  background: none; clip-path: none; filter: none; color: #7b2219;
  box-shadow: inset 0 0 0 1px rgb(36 24 14 / .35);
}
html[data-f] .tb-boost:is(:hover, [aria-expanded=true]) { background: rgb(36 24 14 / .06); }
html[data-f] .tb-boost:is(:hover, [aria-expanded=true]) .tb-boost-word { text-decoration: underline; text-underline-offset: 3px; }
html[data-f] .tb-boost-word { font: 600 15px/18px var(--font-body); }
html[data-f] .tb-boost img {
  width: 30px !important; height: 30px !important; flex: none;
  filter: drop-shadow(1px 2px 1.5px rgb(36 24 14 / .45)) drop-shadow(0 0 .5px rgb(36 24 14 / .35));
}
/* Boost, option B: a dark leather ribbon with a gilt edge, the larger seal pressed over its left end
   and onto the paper, as a seal fixes a ribbon to a document. */
html[data-f][data-boost=b] .tb-boost, html[data-f][data-boost=b] .tb-boost:is(:hover, [aria-expanded=true]) {
  box-shadow: none; background: none; color: #d8b25a; padding: 0 24px 0 0; gap: 6px; isolation: isolate;
}
html[data-f][data-boost=b] .tb-boost::before, html[data-f][data-boost=b] .tb-boost::after {
  content: ''; position: absolute; z-index: -1; top: 6px; bottom: 6px; left: 20px; right: 0;
  clip-path: polygon(0 0, 100% 0, calc(100% - 9px) 50%, 100% 100%, 0 100%);
}
html[data-f][data-boost=b] .tb-boost::before { background: rgb(216 178 90 / .85); }
html[data-f][data-boost=b] .tb-boost::after {
  inset: 7px 1.5px 7px 21px; background: linear-gradient(rgb(255 228 186 / .08), transparent), #2b1d13;
}
html[data-f][data-boost=b] .tb-boost:is(:hover, [aria-expanded=true])::after { background: #3a2819; }
html[data-f][data-boost=b] .tb-boost img { width: 40px !important; height: 40px !important;
  content: url(assets/art/boost/small/boost-2-small-80.webp); }
html[data-f][data-boost=b] .tb-boost-word { text-shadow: 0 -1px 0 rgb(0 0 0 / .5); }
html[data-f][data-boost=b] .tb-boost:is(:hover, [aria-expanded=true]) .tb-boost-word { text-decoration: none; }

/* The one faction label: crest and name together wherever a faction is named. */
html[data-f] .f-faction { display: inline-flex; align-items: center; gap: 8px; vertical-align: middle; }
html[data-f] .f-hero-standing .f-faction { gap: 6px; margin: 0 1px; }
html[data-f] .f-hero-standing .f-faction-crest { width: 20px; height: 20px; padding: 2px; }
html[data-f] .ui-cbar-toggle .f-faction { gap: 5px; }
html[data-f] .ui-cbar-toggle .f-faction-crest { width: 18px; height: 18px; padding: 2px; }

/* A clear gutter of leather under the tear (as deep as the tier list's head sits below it). A page
   that opens on its control bar starts below the gutter, a stuck bar stops below it, and a fixed
   leather strip under the tear keeps scrolling content out of the gap. */
html[data-f] { --f-gutter: 16px; }
html[data-f] #main:not(:has(.ui-band:not(.ui-cbar))) { padding-top: var(--f-gutter); }
html[data-f] .ui-cbar--sticky { top: calc(var(--top-h) + var(--f-gutter)); border-top: 0; }
html[data-f] #main::before {
  content: ''; position: fixed; z-index: 31; left: 0; right: 0; top: 0; height: calc(var(--top-h) + var(--f-gutter));
  background: var(--d-leather); background-attachment: fixed; pointer-events: none;
}
/* The ornamental rule sits clear below the last control row, its diamond centred on the rule. */
html[data-f] .ui-cbar-inner { padding-bottom: 14px; }

/* F on BiS: the paperdoll art retoned warm (doll_warm.py); "BiS old doll" keeps today's art. */
html[data-f]:not([data-doll=old]) .pdf-frame {
  background-image: image-set(url("assets/art/paperdoll-frame@1x-warm.webp") 1x, url("assets/art/paperdoll-frame@2x-warm.webp") 2x) !important;
}

/* BiS (the system on a second page): the facts lists take the same rules and alternate tone. */
html[data-f] .ui-facts-cell { border-bottom-color: var(--f-rule-row) !important; }

/* From 1760 the tier page splits and the hero moves to the rail: it stacks there. */
@media (min-width: 1760px) {
  html[data-f] .f-hero.f-only { grid-template-columns: auto minmax(0, 1fr); gap: 16px; }
  html[data-f] .f-hero-stats { grid-column: 1 / -1; padding: 14px 0 0; border-left: 0; box-shadow: none; border-top: 1px solid var(--f-groove); justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  html[data-f] .f-hero-actions { grid-column: 1 / -1; }
  html[data-f] .f-hero-actions .f-btn { flex: 1; justify-content: center; }
  html[data-f] .e-lead { padding: 22px 26px; }
}
@media (max-width: 767px) {
  html[data-f] .f-hero.f-only { grid-template-columns: auto minmax(0, 1fr); gap: 14px; }
  html[data-f] .f-hero-stats { grid-column: 1 / -1; padding: 12px 0 0; border-left: 0; box-shadow: none; border-top: 1px solid var(--f-groove); justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  html[data-f] .f-hero-actions { grid-column: 1 / -1; }
  html[data-f] .f-hero-actions .f-btn { flex: 1; justify-content: center; }
  html[data-f] .e-lead { padding: 18px 20px; }
  html[data-f] .f-hero-crest { width: 56px; height: 56px; }
  html[data-f] .f-hero-name { font-size: 22px; line-height: 26px; }
  html[data-f] .ui-rank-list[data-compact] .ui-rg-letter { width: 36px; height: 36px; font-size: 24px; }
}
"""


def f_css() -> str:
    return (
        CSS.replace("__METALS__", metal_rules())
        .replace("__GRAIN__", LEATHER_GRAIN)
        .replace("__BOOKPLATE__", bookplate())
        .replace("__TOOLING__", svg_url(TOOLING_SVG))
    )
