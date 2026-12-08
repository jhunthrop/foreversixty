"""Home, redesigned from the 2026-12-08 persona verdicts: no slogan, no empty desk.

- Signed in (data-home="in"): the player's spec hero card on the painted plate (darkened behind the
  text), with the BiS gap and the top three upgrades; under it "This week" (tier moves and new BiS items
  since the build went live) and a tier-list excerpt (the top five plus the player's row).
- Signed out (data-home="out"): the plate as a compact band, a class and spec picker (ringed crests, the
  specs under each, linking to BiS), and the same excerpt.
Figures come from home-data.json (home_data.py) and the captured tier rows.
"""
import html
import re

from f_content import RankRow, faction_label, hero, number

QUALITY = {2: "uncommon", 3: "rare-text", 4: "epic-text", 5: "legendary"}
SLOT_LABEL = {"finger1": "Ring", "finger2": "Ring", "trinket1": "Trinket", "trinket2": "Trinket", "main_hand": "Main hand",
              "off_hand": "Off hand", "back": "Back"}
EXCERPT_TOP = 5


def icon_rel(build: str, icon: str) -> str:
    return f"data/{build}/icons/{icon}.webp"


def item_icon(build: str, it: dict, used: set[str], size: int = 32) -> str:
    used.add(icon_rel(build, it["icon"]))
    q = QUALITY.get(it["quality"], "common")
    return (f'<img class="h-icon" src="assets/{icon_rel(build, it["icon"])}" width="{size}" height="{size}" alt="" '
            f'style="--q: var(--color-rarity-{q.removesuffix("-text")});">')


def item_name(it: dict) -> str:
    q = QUALITY.get(it["quality"], "common")
    return f'<span class="h-item" style="color: var(--color-rarity-{q});">{html.escape(it["name"])}</span>'


def slot_label(slot: str) -> str:
    return SLOT_LABEL.get(slot, slot.replace("_", " ").capitalize())


def crest(cls: str, used: set[str], size: int) -> str:
    used.add(f"icons/hd/crests/{cls}.webp")
    return (f'<img class="crest h-crest" src="assets/icons/hd/crests/{cls}.webp" width="{size}" height="{size}" alt="" '
            f'style="--c: var(--color-class-{cls});">')


def excerpt(rows: list[RankRow], used: set[str]) -> str:
    """The top five and the player's row, with a bar against #1."""
    shown = rows[:EXCERPT_TOP] + [r for r in rows[EXCERPT_TOP:] if r.current]
    top = number(rows[0].dps)
    items = []
    for r in shown:
        cls = r.key.split("/")[0]
        share = number(r.dps) / top * 100
        cur = ' aria-current="true"' if r.current else ""
        items.append(
            f'<li class="h-tier-row"{cur} style="--rr-tone: var(--color-class-{cls});">'
            f'<span class="h-rank">{r.rank}</span>{crest(cls, used, 28)}'
            f'<a class="h-tier-name" href="#" style="color: var(--color-class-{cls});">{r.name}</a>'
            f'<span class="h-bar"><i style="width: {share:.1f}%"></i></span>'
            f'<span class="h-dps">{r.dps}</span><span class="h-gap">{r.gap}</span></li>'
        )
    return (
        '<section class="h-panel ui-surface h-tier"><header class="h-head"><h2>Tier list</h2>'
        f'<span class="h-sub">{faction_label("alliance")} damage, level 60</span>'
        '<a class="h-more" href="#">All 20 specs ›</a></header>'
        f'<ol class="h-tier-rows">{"".join(items)}</ol></section>'
    )


def gap_row(data: dict, used: set[str]) -> str:
    g, build = data["gap"], data["build"]
    ups = "".join(
        f'<li>{item_icon(build, u, used, 36)}<span class="h-up-text">{item_name(u)}'
        f'<small>{slot_label(u["slot"])} · <b>+{u["gain"]} DPS</b></small></span></li>'
        for u in g["upgrades"]
    )
    return (
        '<div class="h-gap-row"><div class="h-gap-count"><b>' + str(g["count"]) + '</b><span>slots not yet<br>best in slot</span></div>'
        f'<div class="h-gap-dps"><span>{g["route_dps"]:,.1f}</span> → <b>{g["set_dps"]:,.1f}</b> DPS</div>'
        f'<ol class="h-ups">{ups}</ol><a class="f-btn" href="#">Your BiS list</a></div>'
    )


def week(data: dict, used: set[str]) -> str:
    w, build = data["week"], data["build"]
    moves = "".join(
        f'<li>{crest(m["cls"], used, 24)}<span class="h-w-name" style="color: var(--color-class-{m["cls"]});">{m["spec"]}</span>'
        f'<span class="h-w-move" data-dir="{"up" if m["to"] < m["from"] else "down"}">'
        f'#{m["from"]} → #{m["to"]}</span><span class="h-w-dps">{m["dps"]:,.1f}</span></li>'
        for m in w["moves"]
    )
    new = "".join(
        f'<li>{item_icon(build, n, used, 24)}<span class="h-w-item">{item_name(n)}'
        f'<small><span style="color: var(--color-class-{n["cls"]});">{n["spec"]}</span> · {slot_label(n["slot"])}</small></span>'
        f'<span class="h-w-src">{html.escape(n["source"])}</span></li>'
        for n in w["new_bis"]
    )
    return (
        '<section class="h-panel ui-surface h-week"><header class="h-head"><h2>This week</h2>'
        f'<span class="h-sub">Since build {build} went live, {w["since"]}</span></header>'
        '<h3>Tier moves</h3><ol class="h-w-list">' + moves + '</ol>'
        f'<h3>New best in slot <span class="h-sub">{w["new_bis_total"]} across every spec</span></h3><ol class="h-w-list">' + new + '</ol></section>'
    )


def picker(data: dict, used: set[str]) -> str:
    cards = "".join(
        f'<li class="h-class">{crest(c["cls"], used, 48)}<b style="color: var(--color-class-{c["cls"]});">{c["name"]}</b>'
        '<ul>' + "".join(f'<li><a href="#">{s["name"]}</a></li>' for s in c["specs"]) + '</ul></li>'
        for c in data["picker"]
    )
    return f'<section class="h-pick"><h2 class="h-pick-title">Best in slot by class</h2><ol class="h-classes">{cards}</ol></section>'


def home_in(rows: list[RankRow], data: dict, used: set[str]) -> str:
    card = hero(rows, "alliance")
    return (
        '<section class="h-home h-home-in" aria-label="Home">'
        f'<div class="h-card ui-surface">{card}{gap_row(data, used)}</div>'
        f'<div class="h-cols">{week(data, used)}{excerpt(rows, used)}</div></section>'
    )


def home_out(rows: list[RankRow], data: dict, used: set[str]) -> str:
    return (
        '<section class="h-home h-home-out" aria-label="Home">'
        f'<div class="h-band"><h1>Pick your spec</h1><p>Build {data["build"]} · sims updated 8 Dec</p>'
        '<a class="f-btn f-btn-primary" href="#">Sign in with Battle.net</a></div>'
        f'{picker(data, used)}<div class="h-cols h-cols-one">{excerpt(rows, used)}</div></section>'
    )


def home2_markup(doc: str, rows: list[RankRow], data: dict, used: set[str]) -> str:
    markup = home_in(rows, data, used) + home_out(rows, data, used)
    doc, n = re.subn(r'(<main id="main"[^>]*>)', lambda m: m.group(1) + markup, doc, count=1)
    if n == 0:
        raise SystemExit("main not found for the home")
    return doc


F = "html[data-f]"
HOME2_CSS = f"""
/* ===== Home, signed in and signed out (home_content.py) ===== */
.h-home {{ display: none; }}
{F}[data-home=in] #main > :not(.h-home-in), {F}[data-home=out] #main > :not(.h-home-out) {{ display: none; }}
{F}[data-home=in] .h-home-in, {F}[data-home=out] .h-home-out {{ display: grid; gap: 22px; padding: 28px 40px 40px; }}
.h-card {{ position: relative; padding: 0 !important;
  background: linear-gradient(90deg, rgb(18 12 8 / .94) 0, rgb(18 12 8 / .86) 52%, rgb(18 12 8 / .62) 100%),
    var(--h-plate) center 40% / cover no-repeat, #2b1d13 !important; }}
.h-card .f-hero {{ padding: 26px 32px 20px; }}
{F} .h-card .f-hero-stats > div:nth-child(3) {{ display: none; }}
.h-card .f-hero .f-hero-name {{ font-size: 30px; line-height: 34px; }}
.h-gap-row {{ display: grid; grid-template-columns: auto auto 1fr auto; gap: 26px; align-items: center; padding: 16px 32px 20px;
  border-top: 1px solid rgb(0 0 0 / .55); box-shadow: inset 0 1px 0 rgb(255 226 180 / .1); background: rgb(10 6 4 / .35); }}
.h-gap-count {{ display: flex; align-items: center; gap: 10px; }}
.h-gap-count b {{ font: 400 40px/1 var(--font-title); color: #fffaf0; }}
.h-gap-count span {{ font: 600 13px/17px var(--font-body); color: #d0c5b4; }}
.h-gap-dps {{ font: 600 15px var(--font-body); color: #d0c5b4; font-variant-numeric: tabular-nums; white-space: nowrap; }}
.h-gap-dps b {{ color: #fffaf0; font-size: 18px; }}
.h-ups {{ display: flex; gap: 22px; margin: 0; padding: 0; list-style: none; min-width: 0; }}
.h-ups li {{ display: flex; align-items: center; gap: 10px; min-width: 0; }}
.h-up-text {{ display: grid; min-width: 0; font: 600 14px/18px var(--font-body); }}
.h-up-text small {{ font: 400 13px/17px var(--font-body); color: #d0c5b4; white-space: nowrap; }}
.h-up-text .h-item {{ white-space: normal; }}
@media (min-width: 1024px) {{
  {F} .f-hero-standing {{ white-space: nowrap; }}
  {F} .f-hero.f-only {{ grid-template-columns: auto max-content minmax(0, 1fr) auto; }}
  {F} .h-card .f-hero-stats {{ gap: 24px; padding: 0 22px; }}
}}
.h-up-text small b {{ color: #fffaf0; font-weight: 600; }}
.h-icon {{ flex: none; border: 1px solid var(--q); border-radius: 3px; box-shadow: 0 1px 2px rgb(0 0 0 / .7); background: #110a05; }}
.h-item {{ overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }}
.h-cols {{ display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 22px; align-items: start; }}
.h-cols-one {{ grid-template-columns: minmax(0, 1fr); }}
.h-panel {{ padding: 18px 22px 20px !important; }}
.h-head {{ display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px; flex-wrap: wrap; }}
.h-head h2, .h-pick-title {{ margin: 0; font: 400 22px/28px var(--font-title); color: #f3eee2; }}
.h-sub {{ font: 600 13px var(--font-body); color: #cfc5b6; display: inline-flex; align-items: center; gap: 6px; }}
.h-sub .f-faction-crest {{ width: 20px; height: 20px; }}
.h-more {{ margin-left: auto; font: 600 14px var(--font-body); color: var(--color-gold); }}
.h-week h3 {{ margin: 14px 0 6px; font: 600 12px/16px var(--font-body); letter-spacing: .06em; text-transform: uppercase; color: #cfc5b6; }}
.h-w-list {{ margin: 0; padding: 0; list-style: none; }}
.h-w-list li {{ display: grid; grid-template-columns: 24px minmax(0, 1fr) auto auto; gap: 10px; align-items: center; padding: 6px 0;
  border-bottom: 1px solid rgb(0 0 0 / .32); box-shadow: 0 1px 0 rgb(255 226 180 / .045); font: 600 14px/18px var(--font-body); }}
.h-w-list li:last-child {{ border-bottom: 0; box-shadow: none; }}
.h-w-move {{ color: #fffaf0; font-variant-numeric: tabular-nums; }}
.h-w-move[data-dir=up]::before {{ content: '▲ '; color: #8fd16a; }}
.h-w-move[data-dir=down]::before {{ content: '▼ '; color: #ff8a73; }}
.h-w-dps {{ color: #d8cebf; font-weight: 400; font-variant-numeric: tabular-nums; min-width: 4.5em; text-align: right; }}
.h-w-item {{ display: grid; min-width: 0; }}
.h-w-item small {{ font: 400 13px/17px var(--font-body); color: #d0c5b4; }}
.h-w-src {{ grid-column: 3 / 5; font: 400 13px var(--font-body); color: #d0c5b4; text-align: right; max-width: 15em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }}
.h-tier-rows {{ margin: 0; padding: 0; list-style: none; }}
.h-tier-row {{ display: grid; grid-template-columns: 22px 28px minmax(0, 1fr) 110px 64px 52px; gap: 10px; align-items: center;
  padding: 7px 8px; border-bottom: 1px solid rgb(0 0 0 / .32); box-shadow: 0 1px 0 rgb(255 226 180 / .045); font: 600 14px/18px var(--font-body); }}
.h-tier-row:last-child {{ border-bottom: 0; box-shadow: none; }}
.h-tier-row[aria-current=true] {{ background: var(--you-tint); box-shadow: inset 3px 0 0 var(--you-edge); }}
.h-rank {{ color: #cfc5b6; text-align: right; font-variant-numeric: tabular-nums; }}
.h-tier-row[aria-current=true] .h-rank {{ color: #fffaf0; }}
.h-tier-name {{ text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }}
.h-bar {{ height: 8px; border-radius: 2px; background: #110a05; box-shadow: inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 rgb(255 226 180 / .16); }}
.h-bar i {{ display: block; height: 100%; border-radius: 1px; background: color-mix(in srgb, var(--rr-tone) 66%, #1a110a);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .22); }}
.h-dps {{ color: #fffaf0; text-align: right; font-variant-numeric: tabular-nums; }}
.h-gap {{ color: #d8cebf; font-weight: 400; text-align: right; font-variant-numeric: tabular-nums; }}
.h-crest {{ flex: none; }}
/* Signed out: the plate as a compact band, then the picker. */
.h-band {{ display: grid; justify-items: start; align-content: center; gap: 10px; min-height: 168px; padding: 26px 36px;
  border: 1px solid #050302; border-radius: 9px;
  background: linear-gradient(90deg, rgb(18 12 8 / .9) 0, rgb(18 12 8 / .72) 50%, rgb(18 12 8 / .3) 100%), var(--h-plate) center 42% / cover;
  box-shadow: inset 0 0 0 1px rgb(216 178 90 / .42), 0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6), 0 12px 22px rgb(0 0 0 / .5); }}
.h-band h1 {{ margin: 0; font: 400 34px/1.1 var(--font-title); color: #f6ecd8; text-shadow: 0 1px 3px rgb(0 0 0 / .7); }}
.h-band p {{ margin: 0; font: 600 15px/1.4 var(--font-body); color: #eadfca; text-shadow: 0 1px 2px rgb(0 0 0 / .8); }}
.h-pick {{ display: grid; gap: 12px; }}
.h-classes {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }}
.h-class {{ display: grid; grid-template-columns: 48px minmax(0, 1fr); column-gap: 12px; align-items: center; padding: 12px 14px;
  border: 1px solid #050302; border-radius: 9px;
  background: linear-gradient(rgb(255 226 184 / .1), rgb(255 226 184 / 0) 44px), var(--real-panel) 0 0 / 384px 384px, #2b1d13;
  box-shadow: inset 0 0 0 1px rgb(216 178 90 / .42), 0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6); }}
.h-class .h-crest {{ grid-row: 1 / 3; }}
.h-class b {{ font: 400 19px/24px var(--font-title); }}
.h-class ul {{ display: flex; flex-wrap: wrap; gap: 2px 10px; margin: 0; padding: 0; list-style: none; }}
.h-class a {{ font: 600 13px/20px var(--font-body); color: #efe9e0; text-decoration: underline; text-decoration-color: rgb(239 233 224 / .35); text-underline-offset: 3px; }}
.h-class a:hover {{ color: var(--color-gold); text-decoration-color: currentColor; }}
@media (max-width: 1023px) {{
  {F}[data-home=in] .h-home-in, {F}[data-home=out] .h-home-out {{ padding: 16px 12px 28px; gap: 14px; }}
  .h-cols {{ grid-template-columns: minmax(0, 1fr); }}
  .h-gap-row {{ grid-template-columns: auto 1fr; gap: 12px 16px; padding: 14px 16px; }}
  .h-ups {{ grid-column: 1 / -1; display: grid; gap: 10px; }}
  .h-gap-row > .f-btn {{ grid-column: 1 / -1; justify-content: center; }}
  .h-card .f-hero {{ padding: 16px; }}
  .h-tier-row {{ grid-template-columns: 20px 28px minmax(0, 1fr) 64px 48px; }}
  .h-tier-row .h-bar {{ display: none; }}
  .h-band {{ min-height: 120px; padding: 18px; }}
  .h-band h1 {{ font-size: 26px; }}
  .h-classes {{ grid-template-columns: minmax(0, 1fr); gap: 8px; }}
  .h-w-src {{ display: none; }}
  .h-w-list li {{ grid-template-columns: 24px minmax(0, 1fr) auto; }}
  .h-w-dps {{ display: none; }}
  .h-panel {{ padding: 14px 14px 16px !important; }}
}}
"""
