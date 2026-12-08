"""Fixes from the 2026-12-08 persona verdicts, applied to the captured pages in the review build.

- The character's faction (Night Elf, so Alliance) is the tier list's default, not the captured Horde.
- The phone menu's guild card gets a "Boost <guild>" secondary button, 40 px high.
- The tier hero collapses to one line on a phone: rank, DPS, gap.
- BiS: the stat rows carry a share bar and their error; Hit to cap is the band's real figures; Where to go
  is a table of source, BiS item count and item icons.
- Focus-visible rings (UX verdict): 2 px #ffec71 with a 2 px offset on leather, 2 px ink on paper.
- The "you" marker: a 3 px oxblood left edge and a faint warm tint (default); the desk ribbon is the
  data-you=ribbon toggle (lit_content.py).
"""
import html
import re

from home_content import item_icon

GUILD = "Culture"
HIT_CAP_SPECIALS = 9  # % against a level-63 target (web/src/lib/bis/types.ts)


def follow_character_faction(doc: str) -> str:
    """Show the Alliance list and check its toggle (the capture opened on Horde)."""
    doc = doc.replace(' data-tier-faction="horde"', "", 1)
    for faction, checked in (("alliance", "true"), ("horde", "false")):
        doc, n = re.subn(
            rf'aria-checked="(?:true|false)"( tabindex="[-0-9]+")? data-value="{faction}"',
            lambda m, c=checked: f'aria-checked="{c}"{(m.group(1) or "").replace("-1", "0") if c == "true" else (m.group(1) or "").replace("0", "-1")} data-value="{faction}"',
            doc,
        )
    return doc


def guild_card(doc: str) -> str:
    """The nav's guild card, plus a way to boost from the menu (the phone bar hides Boost)."""
    doc, n = re.subn(
        r'(<a class="nav-support" data-testid="nav-support"[^>]*>.*?</a>)',
        lambda m: f'<div class="nav-support-wrap">{m.group(1)}<a class="nav-boost" href="#" data-testid="nav-boost">Boost {GUILD}</a></div>',
        doc,
        count=1,
        flags=re.S,
    )
    if n == 0:
        raise SystemExit("guild card not found")
    return doc


def hero_line(doc: str) -> str:
    """One line for the phone: the tier, the spec, rank, DPS and the gap, from the hero's own figures."""
    m = re.search(
        r'<h2 class="f-hero-name"[^>]*>([^<]+)</h2><p class="f-hero-standing"><span class="f-cap" data-group="(\w)">\w</span>'
        r'<span>#(\d+) of (\d+).*?<dd class="f-hero-big">([^<]+)</dd></div><div><dt>Gap to #1</dt><dd>([^<·]+)',
        doc, flags=re.S)
    if m is None:
        return doc
    name, group, rank, _, dps, gap = (g.strip() for g in m.groups())
    line = (f'<p class="f-hero-line"><span class="f-cap" data-group="{group}">{group}</span><b>{name}</b>'
            f'<span>#{rank} · {dps} DPS · {gap}</span></p>')
    return doc.replace('<div class="f-hero-id">', '<div class="f-hero-id">' + line, 1)


def weight_rows(doc: str, data: dict) -> str:
    for row in data["weights"]["rows"]:
        err = "±<0.01" if row["error"] < 0.01 else f'±{row["error"]:.2f}'
        cell = (f'<span class="f-share" aria-hidden="true"><i style="width: {row["value"] * 100:.0f}%"></i></span>'
                f'<b>{row["value"]:.2f}</b><small>{err}</small>')
        doc, n = re.subn(rf'(data-testid="bis-weight-row-{row["stat"]}">).*?(</dd>)', lambda m: m.group(1) + cell + m.group(2),
                         doc, count=1, flags=re.S)
        if n == 0:
            raise SystemExit(f"weight row {row['stat']} not found")
    return doc


def hit_cap(doc: str, data: dict) -> str:
    h = data["weights"]["hit_to_cap"]
    white_cap = h["baseline"] + h["white"]
    specials = "capped" if h["specials"] == 0 else f'{h["specials"]:g}% to go'
    facts = (
        '<dl class="f-hitcap" data-testid="bis-hit-cap"><div><dt>Hit on this set</dt><dd>' + f'{h["baseline"]:g}%</dd></div>'
        f'<div><dt>Specials, {HIT_CAP_SPECIALS}% cap</dt><dd>{specials}</dd></div>'
        f'<div><dt>White swings, {white_cap:g}% cap</dt><dd>{h["white"]:g}% to go</dd></div></dl>'
    )
    doc, n = re.subn(r'<p class="bis-side-line[^"]*"[^>]*data-testid="bis-hit-cap">.*?</p>', facts, doc, count=1, flags=re.S)
    if n == 0:
        raise SystemExit("hit cap line not found")
    return doc


def where_table(doc: str, data: dict, used: set[str]) -> str:
    rows = "".join(
        f'<tr><th scope="row"><a href="#">{html.escape(r["source"])}</a><span class="f-kind">{r["kind"]}</span></th>'
        f'<td class="f-num">{len(r["items"])}</td><td class="f-icons">'
        + "".join(f'<span title="{html.escape(it["name"])}">{item_icon(data["build"], it, used, 24)}</span>' for it in r["items"])
        + "</td></tr>"
        for r in data["where"]
    )
    g = data["gap"]
    table = (
        '<div class="bis-side-body f-where"><table class="f-where-table"><thead><tr><th scope="col">Source</th>'
        '<th scope="col" class="f-num">BiS</th><th scope="col">Items</th></tr></thead>'
        f'<tbody>{rows}</tbody></table><p class="f-where-route">Dungeons only: <b>{g["route_dps"]:,.1f} DPS</b>, '
        f'{g["count"]} slots differ, {g["set_dps"] - g["route_dps"]:,.1f} DPS below this set</p></div>'
    )
    doc, n = re.subn(r'<div class="bis-side-body bis-stops[^"]*">.*?</div>', table, doc, count=1, flags=re.S)
    if n == 0:
        raise SystemExit("Where to go chips not found")
    return doc


def bis_fixes(doc: str, data: dict, used: set[str]) -> str:
    return where_table(hit_cap(weight_rows(doc, data), data), data, used)


def page_fixes(doc: str, tier_page: bool) -> str:
    doc = guild_card(doc)
    return hero_line(doc) if tier_page else doc


F = "html[data-f]"
FIXES_CSS = f"""
/* ===== Verdict fixes (fixes.py) ===== */
{F} {{ --you-edge: #9e2a1e; --you-tint: rgb(216 140 90 / .08); --h-plate: url("assets/real/hero.webp"); }}
/* The "you" marker: a 3 px oxblood left edge and a faint warm tint; no ribbon on the desk by default. */
{F}:not([data-you=ribbon]) .ui-rank-row[aria-current=true] {{ background: var(--you-tint); box-shadow: inset 3px 0 0 var(--you-edge); }}
{F}:not([data-you=ribbon]) .ui-rank-row[aria-current=true]::before {{ content: none; }}
{F}:not([data-you=ribbon]) .ui-surface:has(.ui-rank-row[aria-current=true]) {{ overflow: hidden; }}

/* Focus: 2 px #ffec71 with a 2 px offset on leather; 2 px ink on paper. .mock-focus shows it in a still. */
{F} :is(a, button, [role=radio], select, input, [tabindex]):is(:focus-visible, .mock-focus) {{ outline: 2px solid #ffec71; outline-offset: 2px; }}
{F} :is(.side, .top) :is(a, button, [role=radio], input, [tabindex]):is(:focus-visible, .mock-focus) {{ outline-color: #24180e; }}
{F} .ui-rank-row:has(.ui-rr-link:is(:focus-visible, .mock-focus)) {{ outline: 2px solid #ffec71; outline-offset: -2px; border-radius: 2px; }}
{F} .ui-rank-row .ui-rr-link:is(:focus-visible, .mock-focus) {{ outline: 0; }}

/* The faction toggle: the checked side takes the desk's "you are here" underline. */
{F} .ui-seg-item[aria-checked=true] {{ box-shadow: inset 0 -3px 0 #e0533c; }}

/* The guild card on the paper, with its Boost button (secondary, 40 px). */
{F} .nav-support-wrap {{ display: grid; gap: 8px; margin: 8px 0 0; padding: 0 0 10px; border-radius: 6px;
  background: var(--ink-hover); box-shadow: inset 0 0 0 1px var(--ink-rule); }}
{F} .nav-support-wrap .nav-support {{ margin: 0; background: none; box-shadow: none; }}
{F} .nav-boost {{ display: flex; align-items: center; justify-content: center; height: 40px; margin: 0 12px; border-radius: 3px;
  font: 600 15px var(--font-body); color: #7b2219; text-decoration: none; border: 1px solid rgb(123 34 25 / .55);
  background: rgb(255 250 240 / .35); }}
{F} .nav-boost:hover {{ background: rgb(123 34 25 / .08); }}

/* The tier hero on a phone: one line. */
{F} .f-hero-line {{ display: none; }}
@media (max-width: 639px) {{
  {F} .e-lead {{ padding: 12px 14px; }}
  {F} .f-hero:not(.h-card .f-hero) {{ display: block !important; }}
  {F} .f-hero:not(.h-card .f-hero) > :not(.f-hero-id), {F} .f-hero:not(.h-card .f-hero) .f-hero-id > :not(.f-hero-line), {F} .e-lead .f-fleuron {{ display: none; }}
  {F} .f-hero-line {{ display: flex; align-items: center; gap: 8px; margin: 0; white-space: nowrap; font: 600 14px/20px var(--font-body); color: #efe9e0; }}
  {F} .f-hero-line b {{ font-weight: 700; color: var(--color-class-warrior); }}
  {F} .f-hero-line .f-cap {{ width: 22px; height: 22px; font-size: 15px; }}
  {F} .f-hero-line span:last-child {{ font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; }}
}}

/* BiS, What to stack: a share bar against the top stat, the value, the error. */
{F} [data-testid^=bis-weight-row-] {{ display: flex; align-items: center; justify-content: flex-end; gap: 10px; }}
{F} .f-share {{ flex: 1; max-width: 140px; height: 8px; border-radius: 2px; background: #110a05;
  box-shadow: inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 rgb(255 226 180 / .16); }}
{F} .f-share i {{ display: block; height: 100%; border-radius: 1px; background: #b8924a; box-shadow: inset 0 1px 0 rgb(255 255 255 / .22); }}
{F} [data-testid^=bis-weight-row-] small {{ min-width: 3.6em; font: 400 13px var(--font-body); color: #cfc5b6; text-align: left; }}
{F} .f-hitcap {{ display: grid; grid-template-columns: repeat(3, auto); gap: 6px 18px; margin: 12px 0 4px; padding-top: 10px;
  border-top: 1px solid rgb(0 0 0 / .32); box-shadow: inset 0 1px 0 rgb(255 226 180 / .045); }}
{F} .f-hitcap dt {{ font: 600 12px/16px var(--font-body); color: #cfc5b6; }}
{F} .f-hitcap dd {{ margin: 2px 0 0; font: 600 15px/20px var(--font-body); color: #fffaf0; font-variant-numeric: tabular-nums; }}

/* BiS, Where to go: source, count, icons. Only the source is a link; the kind is a muted tag. */
{F} .f-where-table {{ width: 100%; table-layout: fixed; border-collapse: collapse; font: 600 14px/18px var(--font-body); }}
{F} .f-where-table thead th {{ padding: 0 8px 8px 0; font: 600 12px/16px var(--font-body); color: #cfc5b6; text-align: left; }}
{F} .f-where-table tbody tr {{ border-top: 1px solid rgb(0 0 0 / .32); box-shadow: inset 0 1px 0 rgb(255 226 180 / .045); }}
{F} .f-where-table :is(th, td) {{ padding: 6px 8px 6px 0; vertical-align: middle; }}
{F} .f-where-table th[scope=row] {{ text-align: left; font-weight: 600; }}
{F} .f-where-table th[scope=row] a {{ color: var(--color-gold); text-decoration: none; }}
{F} .f-kind {{ display: inline-block; margin-left: 8px; padding: 0 6px; border-radius: 2px; font: 600 11px/18px var(--font-body);
  color: #cfc5b6; background: rgb(0 0 0 / .25); box-shadow: inset 0 0 0 1px rgb(255 226 180 / .1); }}
{F} .f-where-table .f-num {{ text-align: right; color: #fffaf0; font-variant-numeric: tabular-nums; width: 3em; }}
{F} .f-icons {{ white-space: nowrap; padding: 6px 0 6px 6px !important; width: 90px; }}
{F} .f-where-table thead th:last-child {{ width: 90px; padding-left: 6px; }}
{F} .f-where-table thead .f-num {{ width: 3em; }}
{F} .f-icons > span {{ display: inline-block; margin-right: 3px; vertical-align: middle; }}
{F} .f-icons .h-icon {{ display: block; }}
{F} .f-where-route {{ margin: 10px 0 0; font: 400 13px/18px var(--font-body); color: #cfc5b6; }}
{F} .f-where-route b {{ color: #fffaf0; font-weight: 600; }}
"""
