"""Shared CSS and helpers for the web-layout redesign mocks (design/specs/2026-11-05-web-layout.md).

One responsive HTML file per page, built from one flat system: three surfaces, one control bar, one type
scale, one page column. Tokens are the shipped ones (web/src/styles/tokens.css); the new ones are
marked `proposed`. Content is sample text for layout; the build renders from data.
"""
import base64
import json
import os
import re
from html import escape
from pathlib import Path

from mocklib import ROOT, CLASS_COLOR, crest
from wide_lib import icon, crest_img, QCOL  # same real-icon helpers

# Where write() puts a mock: the committed design/mocks/web, or FS_MOCK_OUT (the parity specs render their mocks at test
# time into test-results, design/parity.md).
OUT = Path(os.environ.get('FS_MOCK_OUT') or Path(__file__).resolve().parent / 'web')

# The parity gate's region names (design/parity.md; web/src/lib/ui/regions.ts is the same list). The mock
# emits them as data-region, the built primitives emit the same, and web/tests/e2e/support/parity.ts pairs them.
REGION = {'site_header': 'site-header', 'site_footer': 'site-footer', 'head': 'head', 'head_title': 'head-title', 'head_meta': 'head-meta', 'head_answer': 'head-answer',
          'controls': 'controls', 'countdowns': 'countdowns', 'summary': 'summary', 'notes': 'notes', 'plate': 'plate', 'slots': 'slots',
          'paperdoll_medallion': 'paperdoll-medallion', 'paperdoll_centre': 'paperdoll-centre',
          'inspector': 'inspector', 'inspector_inline': 'inspector-inline', 'footer_note': 'footer-note',
          'intro': 'intro', 'dialog': 'dialog'}


def region_slug(title: str) -> str:
    """A Section's region, `section-<slug>`: sectionRegion in web/src/lib/ui/regions.ts."""
    import re
    return 'section-' + re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', title.lower()))
RENDERS = Path(__file__).resolve().parent / 'renders' / 'web'

CSS = '''
:root{--bg:#07090d;--raised:#0d111a;--hover:#131824;--line:#262e40;--line-soft:#1c2230;--line-warm:#3a3326;
--text:#e9e4d8;--strong:#f2eee4;--muted:#9a9484;--nav:#b9b3a4;--gold:#e5b955;--gold-hover:#f5d27a;--kill:#7fd48a;--wipe:#f0736b;
--font-title:'Marcellus',Georgia,serif;--font-body:'Barlow','Helvetica Neue',Arial,sans-serif;
/* proposed layout tokens */
--page-max:1344px;--page-gutter:48px;--page-inset:18px;--section-gap:48px;--gap:24px;--measure-reading:720px;--rail-w:360px;--toc-w:200px;
--bar-h:56px;--row-h:56px}
@media(min-width:768px){:root{--page-inset:0px}}
@media(min-width:1760px){:root{--page-max:clamp(1600px,calc(100vw - 160px),1792px);--page-gutter:64px;--section-gap:64px;--gap:32px;--rail-w:400px}}
*{box-sizing:border-box}
html{font-size:16px}
html,body{margin:0;background:var(--bg);color:var(--text);font-family:var(--font-body)}body{font-size:15px;line-height:24px}
a{color:var(--gold);text-decoration:none}a:hover{color:var(--gold-hover)}
h1,h2,h3,p,ul,dl,dd{margin:0}ul{padding:0;list-style:none}
:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
/* type scale, decided 2026-11-05 (option 2 with class colour): Marcellus for the page title only, once per page, in the
   spec or class colour; everything else is Barlow. Item names 700 in quality colour, section heads 700 normal case,
   numbers Barlow tabular. No mono, no condensed, no all-caps headings. Nothing under 12. */
.t-title{font:400 40px/46px var(--font-title);letter-spacing:.01em;color:var(--strong)}
.t-h2{font:700 22px/28px var(--font-body);color:var(--strong)}
.t-h3{font:700 18px/24px var(--font-body);color:var(--strong)}
.t-item{font:700 18px/22px var(--font-body)}
.t-lead{font-size:17px;line-height:26px;max-width:62ch;color:var(--text)}
.t-prose{font-size:16px;line-height:26px;max-width:var(--measure-reading)}
.t-small{font-size:13px;line-height:20px;color:var(--muted)}
.t-label{font:700 12px/16px var(--font-body);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.num{font-family:var(--font-body);font-variant-numeric:tabular-nums;font-weight:700}
.strong{color:var(--strong)}.muted{color:var(--muted)}.gold{color:var(--gold)}.kill{color:var(--kill)}.wipe{color:var(--wipe)}
@media(max-width:767px){.t-title{font-size:32px;line-height:38px}.t-h2{font-size:20px;line-height:26px}}
/* the one page column */
.pc{width:100%;max-width:var(--page-max);margin-inline:auto;padding-inline:var(--page-inset)}
@media(min-width:768px){.pc{padding-inline:var(--page-gutter)}}
.full-bleed{width:100%}
/* surfaces: S0 page, S1 plate (the page's one primary object), S2 hover. Nothing else has a box. */
.plate{background:var(--raised);border:1px solid var(--line);border-radius:6px;min-width:0}
.rule{border-top:1px solid var(--line-soft)}
.section{padding-top:var(--section-gap)}
.sh{display:flex;align-items:baseline;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--line-soft);margin-bottom:16px}
.sh .t-small{margin-left:auto}
/* buttons: one primary per view */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 18px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--strong);font:700 13px/16px var(--font-body);letter-spacing:.01em;white-space:nowrap}
.btn:hover{border-color:var(--gold);color:var(--gold-hover)}
.btn.primary{background:var(--gold);border-color:var(--gold);color:#17110a}.btn.primary:hover{background:var(--gold-hover);color:#17110a}
.btn.sm{height:36px;padding:0 18px}
.link{font-weight:600}
.pill{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:3px;font:600 12px/16px var(--font-body);letter-spacing:.01em;border:1px solid var(--gold);color:var(--gold)}
.ic{border-radius:5px;border:1px solid #4a4030;background:#10141d;flex:none;display:inline-block;object-fit:cover}
.ic.q3{border-color:#0070dd}.ic.q4{border-color:#a335ee}.ic.q2{border-color:#1eff00}.ic.q5{border-color:#ff8000}
.crest{flex-shrink:0;object-fit:cover;border-radius:999px;box-shadow:0 0 0 2px color-mix(in srgb,var(--c) 55%,transparent);background:var(--raised)}
.bar-track{height:8px;border-radius:3px;background:var(--line-soft);overflow:hidden}.bar-track>i{display:block;height:100%;background:var(--gold);border-radius:3px}
/* page head: crest + title left, the answer right */
.head{display:grid;gap:16px;padding-block:16px 14px;grid-template-columns:minmax(0,1fr);align-items:start}
.head .id{display:flex;gap:16px;align-items:center;min-width:0}
.head .id>div{min-width:0}
.head .ans{display:flex;flex-direction:column;gap:4px}
@media(min-width:900px){.head{grid-template-columns:minmax(0,1fr) auto;padding-block:20px 16px}.head .ans{align-items:flex-end;text-align:right}}
/* THE control bar: one pattern for every page */
.cbar{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(6px);border-block:1px solid var(--line-soft)}
.cbar .pc{display:flex;align-items:center;gap:20px;min-height:var(--bar-h);padding-block:6px;flex-wrap:wrap}
.cbar .grp{display:flex;align-items:center;gap:8px}
.cbar .grp>.t-label{display:none}
@media(min-width:1280px){.cbar:not([data-labels-from="1920"]) .grp>.t-label{display:block}}
@media(min-width:1920px){.cbar .grp>.t-label{display:block}}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:4px;overflow:hidden}
.seg a{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;font:600 14px/16px var(--font-body);color:var(--nav);border-left:1px solid var(--line-soft);white-space:nowrap}
.seg a:first-child{border-left:0}
.seg a:hover{background:var(--hover);color:var(--strong)}
.seg a.on{background:#e5b9551a;color:var(--gold);box-shadow:inset 0 -2px 0 var(--gold)}
.seg a .n{font-size:12px;color:var(--muted)}.seg a.on .n{color:var(--gold)}
.sel{display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 12px;border:1px solid var(--line);border-radius:4px;font:600 14px/16px var(--font-body);color:var(--strong)}
.sel::after{content:"\\25BE";color:var(--muted);font-size:12px}
.cbar .end{margin-left:auto;display:flex;gap:16px;align-items:center}
.bar-d{display:none}.bar-m{display:block;width:100%}
@media(min-width:768px){.bar-d{display:contents}.bar-m{display:none}}
.bar-m summary{display:flex;align-items:center;gap:10px;min-height:48px;list-style:none;font:600 14px/20px var(--font-body);color:var(--strong);cursor:pointer}
.bar-m summary::-webkit-details-marker{display:none}
.bar-m summary .chg{margin-left:auto;color:var(--gold);font-size:13px}
.bar-m .stack{display:flex;flex-direction:column;gap:12px;padding-bottom:12px}
.bar-m .seg{display:flex}.bar-m .seg a{flex:1;justify-content:center;height:44px}.bar-m .sel{height:44px;width:100%;justify-content:space-between}
.cbar.static{position:static;background:none;border-top:0}
.mocknote{margin-block:32px 0;font-size:12px;color:var(--muted)}
.ic.fit,.fit>.ic{width:100%!important;height:auto!important;aspect-ratio:1}
'''

# Round 5 (design/specs/2026-11-09-directions.md; docs/design-system.md): the build's shared layer moved onto Blizzard's
# Forever palette, Open Sans with Marcellus headings, the compact title band, nav-tab controls and the soft-cornered
# panel. The parity references draw the same system: this block comes last in every mock (after PRIM_CSS), so each
# shared primitive above takes the round-5 type, size and look in one place, as the built primitives do. The colours
# are design/tokens/tokens.json's web values.
ROUND5_CSS = '''
:root{--bg:#100a06;--raised:#170e09;--hover:#241b15;--line:#3d342d;--line-soft:#2c241f;--text:#e3dfd9;--strong:#fff;
--muted:#e2dcd3;--nav:#fff;--gold:#ffec71;--gold-hover:#f7b90a;--cream:#f3eee2;--accent:#0093b2;--teal:#0f6064;
--teal-edge:#408076;--blue:#114f72;--blue-edge:#1d6a96;--band:#054562;--ground:#67563a;
--font-body:'Open Sans','Open Sans Fallback',Arial,sans-serif}
html,body{background:var(--ground)}
.plate,.ui-surface{--muted:#8b8784}
h1,h2{font-family:var(--font-title);font-weight:400;letter-spacing:-.015em;color:var(--cream)}
.t-title{font-size:26px;line-height:30px;letter-spacing:-.015em}
@media(max-width:767px){.t-title{font-size:21px;line-height:25px}}
.t-h2{font:400 24px/30px var(--font-title);letter-spacing:-.015em;color:var(--cream)}
@media(max-width:767px){.t-h2{font-size:22px;line-height:28px}}
.sec-h .t-h3{font:400 22px/28px var(--font-title);letter-spacing:-.015em;color:var(--cream)}
.sec-h{flex-wrap:wrap;column-gap:12px;row-gap:4px}
section>.sec-h:has(+ .sbox){border-bottom:0}
.sbox{margin-top:12px;padding:8px 20px;background:var(--raised);border:1px solid #000;border-radius:10px;box-shadow:0 0 0 1px rgba(130,112,91,.55);--muted:#8b8784}
.sbox:has(.plate,.ui-surface){padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.sbox>.plate:first-child,.sbox>.rows:first-child{margin-top:0}
@media(max-width:767px){.sbox{padding:4px 14px}}
.t-label,.gridm .h,.dlg-b h3,.menu .mg,.rprose .glabel,.cdn .eb,.cdn .clk>span>span,.frow .wh .k,.rprose th,.rgrp>h3,
.insp-s h3,.irow.slot .lbl{font-family:var(--font-body);letter-spacing:0;text-transform:none}
.head{padding-block:16px 14px}
@media(min-width:900px){.head{padding-block:16px 14px}}
/* from 1024 the band starts at the top of the page column beside the side nav: 26 px over the title (ui/PageHeader) */
@media(min-width:1024px){.head{padding-top:26px}.ph-crumb{padding-top:14px}}
.ph-tabs{margin-top:12px;border-top:1px solid rgba(255,255,255,.14)}
.band-r5{background:var(--band);border-bottom:1px solid #000}
/* the last band piece fades into the ground over --band-fade (web ui/band.css); over a last control bar the band above
   it carries the fade under the bar, so a stuck bar keeps a clean foot */
:root{--band-fade:120px;--band-bar-reach:calc(var(--bar-h) + 1px)}
@media(max-width:767px){:root{--band-fade:64px;--band-bar-reach:49px}}
body{isolation:isolate}
:is(.band-r5:not(:has(~ .band-r5,~ .cbar)),.band-r5:has(~ .cbar):not(:has(~ .cbar ~ .band-r5))){--band-reach:var(--band-fade);position:relative;background:none;border-bottom:0}
:is(.band-r5:not(:has(~ .band-r5,~ .cbar)),.band-r5:has(~ .cbar):not(:has(~ .cbar ~ .band-r5)))::before{content:"";position:absolute;inset:0 0 calc(-1*var(--band-reach));z-index:-1;pointer-events:none;background:var(--band);mask-image:linear-gradient(#000 calc(100% - var(--band-fade)),rgba(0,0,0,.82) calc(100% - var(--band-fade)*.75),rgba(0,0,0,.5) calc(100% - var(--band-fade)*.5),rgba(0,0,0,.18) calc(100% - var(--band-fade)*.25),transparent)}
.band-r5:has(~ .cbar):not(:has(~ .cbar ~ .band-r5)){--band-reach:calc(var(--band-bar-reach) + var(--band-fade))}
.cbar:not(:has(~ .band-r5)){border-bottom:0}
.plate{background:var(--raised);border:1px solid #000;border-radius:10px;box-shadow:0 0 0 1px rgba(130,112,91,.55)}
.cbar{background:var(--band);border-block:1px solid rgba(255,255,255,.14)}
.cbar .pc{row-gap:12px}
.seg{border:0;border-radius:0;gap:4px}
.seg a{border-left:0;padding:0 12px;font:600 15px/16px var(--font-body);color:rgba(255,255,255,.72)}
.seg a.on{background:none;color:var(--strong);box-shadow:inset 0 -3px 0 var(--accent)}
.strip-tabs a.cur{border-bottom-color:var(--accent)}
@media(min-width:768px){.cbar .seg a{flex:0 0 auto}}
.seg a.on .n{color:var(--strong)}
.btn{padding:0 20px;border-radius:6px;font:600 15px/16px var(--font-body);letter-spacing:0;background:var(--blue);border-color:var(--blue-edge)}
.btn.primary{background:var(--teal);border-color:var(--teal-edge);color:var(--strong)}
.btn.sm{padding:0 20px}
'''


def seg(items: list[tuple], extra: str = '', label: str = '') -> str:
    """items: (label, on, count|None, icon_html). A radiogroup of radios, as the built ControlBar and Segmented are."""
    a = ''.join(f'<a href="#" role="radio" aria-checked="{"true" if on else "false"}" class="{"on" if on else ""}">{ic}{lab}{f" <span class=\"n\">{n}</span>" if n is not None else ""}</a>' for lab, on, n, ic in items)
    name = f' aria-label="{label}"' if label else ''
    return f'<span class="seg {extra}" role="radiogroup"{name}>{a}</span>'


def sel(label: str) -> str:
    return f'<span class="sel" role="combobox" aria-label="{label}">{label}</span>'


def control_bar(groups: list[tuple[str, str]], summary: str, end: str = '', open_m: bool = False, sticky: bool = True,
                label: str = 'Controls', labels_from: int = 1280) -> str:
    """groups: (label, html). Desktop: one row. Phone: one summary line that expands in place. Group labels show
    from `labels_from` (1280; the BiS bar 1920, spec 5.13)."""
    d = ''.join(f'<span class="grp"><span class="t-label">{g[0]}</span>{g[1]}</span>' for g in groups)
    m = ''.join(f'<span><span class="t-label" style="display:block;margin-bottom:4px">{g[0]}</span>{g[2] if len(g) > 2 else g[1]}</span>' for g in groups)
    return (f'<div class="cbar full-bleed{"" if sticky else " static"}" role="group" aria-label="{label}" data-region="{REGION["controls"]}" data-labels-from="{labels_from}"><div class="pc"><div class="bar-d">{d}<span class="end">{end}</span></div>'
            f'<details class="bar-m"{" open" if open_m else ""}><summary><span>{summary}</span><span class="chg">Change &#9662;</span></summary><div class="stack">{m}</div></details></div></div>')


# ---- the site chrome: the shipped left-nav shell, captured from the build ------------------------------------
# web/tests/e2e/chrome-capture.spec.ts writes data/chrome/: chrome.css (the site CSS that styles the shell: the custom
# properties, and every other rule scoped to .fs-chrome and stopped at the mock's <main>) and one <mock>.json per parity
# state (the exact shell the build draws in that state, cut where the page body sits: `header` before it, `footer`
# after it) plus four templates. A mock with no capture of its own takes a template: signed out, or signed in with its
# `who`. The mock's <main> stands where Base.astro's page body is (.shell-page's [data-page-body]), full width of the
# page column, so the mock's own .pc and bands take the build's column.
CHROME = Path(__file__).resolve().parent / 'data' / 'chrome'
_CHROME_MARK = '<!--fs-chrome:%s-->'
# The signed-in templates and the character each was captured with (home fixtures): name, class, spec, level.
# template-in is Felsnap (me-34, no guild); template-guild is Thandrel (me-60, Olympus XXVII), whose side nav also draws
# his guild's door. A mock for another character takes template-in with the character swapped in.
_TEMPLATES_IN = {'Felsnap': ('template-in', ('Felsnap', 'hunter', 'Beast Mastery', '34')),
                 'Thandrel': ('template-guild', ('Thandrel', 'warrior', 'Fury', '60'))}
# The page body's breath above the footer (web global.css [data-page-body], owner 2026-11-09): 40 px, 64 from 1024.
PAGE_FOOT_GAP, PAGE_FOOT_GAP_LG = 40, 64


def main_foot_padding(own: str = '0px') -> str:
    """main's padding-bottom: its own (a page's `pb-(--section-gap)` on <main>) plus the page body's breath, which in the build
    sits on Base.astro's wrapper around main, so the two add."""
    return (f'main{{padding-bottom:calc({own} + {PAGE_FOOT_GAP}px)}}'
            f'@media(min-width:1024px){{main{{padding-bottom:calc({own} + {PAGE_FOOT_GAP_LG}px)}}}}')


# The page body fills the page column down to the footer (styles/shell.css .shell-page > [data-page-body]).
_BODY_CSS = '.shell-page>main{flex:1 0 auto;min-width:0}' + main_foot_padding()


def _chrome_file(name: str) -> dict:
    return json.loads((CHROME / f'{name}.json').read_text())


def _with_who(who: tuple) -> dict:
    """The signed-in template for `who`: its own capture, or template-in with the selector's name, class crest and colour,
    and its class and level lines swapped."""
    name, cls, sub = who
    template, captured = _TEMPLATES_IN.get(name, _TEMPLATES_IN['Felsnap'])
    chrome = _chrome_file(template)
    if captured[0] == name:
        return chrome
    level = (re.findall(r'\d+', sub) or [captured[3]])[-1]
    tname, tcls, tspec, tlevel = captured
    cap, tcap = cls.capitalize(), tcls.capitalize()
    swap = {tname: name, f'{tspec} {tcap}': cap, f'{tspec} · {tlevel}': f'{cap} · {level}', f'{tcap} · {tlevel}': f'{cap} · {level}',
            f'level {tlevel}': f'level {level}', f'>{tlevel}<': f'>{level}<', f'crests/{tcls}.webp': f'crests/{cls}.webp',
            f'--color-class-{tcls}': f'--color-class-{cls}'}
    header = chrome['header']
    for old, new in swap.items():
        header = header.replace(old, new)
    html = {**chrome['html'], 'data-pointer-class': cls}
    return {**chrome, 'header': header, 'html': html}


def chrome_for(mock: str, who: tuple | None, state: str = '') -> dict:
    """The capture for this mock when the parity gate checks it, else a template (state: '', 'new' or 'pending')."""
    own = CHROME / f'{mock.removesuffix(".html")}.json'
    if own.exists():
        return json.loads(own.read_text())
    if state:
        return _chrome_file(f'template-{state}')
    return _with_who(who) if who else _chrome_file('template-out')


def page(title: str, body: str, nav: str = '', who: tuple | None = None, note: str = '', chrome_state: str = '') -> str:
    """The mock's page. Its shell is filled in by `write`, which knows the mock's name."""
    n = note or 'Layout mock. Sample content for layout only; the build renders every figure from data. Spec: design/specs/2026-11-05-web-layout.md.'
    mark = _CHROME_MARK % json.dumps({'who': list(who) if who else None, 'state': chrome_state, 'nav': nav})
    return ('<!doctype html><html lang="en"%%HTML_ATTRS%%><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title>'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@600&family=Marcellus&family=Open+Sans:wght@400;600;700&display=swap">'
            '<style>%%CHROME_CSS%%</style><style>%s%s</style></head><body>%s<div class="fs-chrome"><div data-fs-body%%BODY_ATTRS%%>%%HEADER%%'
            '<main>%s</main><!-- %s --><style data-system="round5">%s</style>%%FOOTER%%</div></div></body></html>'
            % (title, CSS, _BODY_CSS, mark, body, n, ROUND5_CSS))


def _mark_door(header: str, nav: str) -> str:
    """A template marks the door of the page it was captured on: mark the mock's own instead, as the build does for its path."""
    header = header.replace(' aria-current="page"', '')
    door = re.search(r'<a href="#" class="door"(?=>(?:(?!</a>).)*?<span class="door-label">%s</span>)' % re.escape(nav), header, re.S)
    return header if door is None else header[:door.end()] + ' aria-current="page"' + header[door.end():]


def _fill_chrome(name: str, html: str) -> str:
    found = re.search(r'<!--fs-chrome:(\{.*?\})-->', html)
    if found is None:
        return html
    spec = json.loads(found.group(1))
    chrome = chrome_for(name, tuple(spec['who']) if spec['who'] else None, spec['state'])
    if spec.get('nav') and not (CHROME / f'{name.removesuffix(".html")}.json').exists():
        chrome = {**chrome, 'header': _mark_door(chrome['header'], spec['nav'])}
    # The captures point the site's files at web/public from design/mocks/web; a mock rendered elsewhere (FS_MOCK_OUT, the
    # parity specs' test-time mocks) gets the path from its own folder.
    public = os.path.relpath(Path(__file__).resolve().parents[2] / 'web' / 'public', OUT)
    local = lambda text: text.replace('../../../web/public', public)
    attrs = ''.join(f' {k}="{escape(local(v), quote=True)}"' for k, v in chrome['html'].items())
    body_attrs = ''.join(f' {k}="{escape(v, quote=True)}"' for k, v in chrome.get('body', {}).items())
    css = (CHROME / 'chrome.css').read_text()
    return (html.replace(found.group(0), '').replace('%HTML_ATTRS%', attrs).replace('%BODY_ATTRS%', body_attrs).replace('%CHROME_CSS%', css)
            .replace('%HEADER%', local(chrome['header'])).replace('%FOOTER%', local(chrome['footer'])))


def write(name: str, html: str) -> Path:
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / name
    p.write_text(_fill_chrome(name, html))
    return p
