"""Web-layout mocks: the API-rendered shared build /b/:id and the static build-unavailable page, composed ONLY from ws_prims
(the shared build reuses ws_planner's own planner blocks, themselves composed from ws_prims).

Data and copy are read at render time, never retyped:
  - design/mocks/data/shared-build-facts.json (node design/mocks/shared_build_facts.mjs): the planner's shared-link copy;
  - design/mocks/data/planner-facts.json (node design/mocks/planner_facts.mjs) for the shared builds' trees and copy;
  - design/mocks/data/pages-facts.json (node design/mocks/pages_facts.mjs) for the 404's class picker web-b-unavailable borrows;
  - api/internal/site/handler.go and page.go (the API's own not-found and unavailable sentences, its planner button) and
    web/src/pages/b-unavailable.astro.
Strings no module carries yet are the PROPOSED dict below; nothing else is typed.

  node design/mocks/shared_build_facts.mjs && python3 design/mocks/ws_shared_build.py [mock ...]
  for p in $(python3 design/mocks/ws_shared_build.py --list); do node design/mocks/ws_shoot.mjs $p 390,1440,1920,2000; done
FS_SHARED_BUILD_FACTS and FS_MOCK_OUT point the generator elsewhere (a parity spec's test-time render).
"""
import json
import os
import re
import sys
from html import escape
from pathlib import Path

from mocklib import CLASS_COLOR
import ws_pages
import ws_planner
import ws_prims
from ws_lib import main_foot_padding, page as _page
from ws_prims import Button, Link, Page, PageForm, PageHeader, assert_no_surface_styles, crest_img, write, REGION

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SH = json.loads(Path(os.environ.get('FS_SHARED_BUILD_FACTS') or HERE / 'data' / 'shared-build-facts.json').read_text())

# Strings the API templates carry but no module does yet.
PROPOSED = {
    'guideLink': 'Talent builds in the class guides',                   # the API message page's second link (page.go)
    'askSender': 'Ask whoever sent it for a fresh link.',               # the API not-found page's line (page.go)
}
# The signed-in viewer of web-b-you (the account of web/tests/e2e/fixtures/home/me-34.json).
VIEWER = ('Felsnap', 'hunter', 'Level 34')
# Each shared build: the planner state it shows, its title (empty: the race and class), the send target, its view count.
SHARED = {
    'shared': ('guide', 'Survival raid build', None, 41),
    'you': ('guide', 'Survival raid build', 'others', 41),
    'holy': ('holy', 'Holy raid healing', 'other_class', 7),
    'fire': ('fire', '', None, 12),
}
MESSAGES = ('missing', 'error', 'unavailable')
CSS = '<style>.acts{display:flex;gap:10px 16px;flex-wrap:wrap;align-items:center}</style>'


def e(t) -> str:
    return escape(str(t), quote=False)


def r(t) -> str:
    return Link(f'{e(t)} &rsaquo;')


def action_button(label: str) -> str:
    """The system Button as the build renders an action (a <button>); a navigation stays the <a> ws_prims draws."""
    return Button(label).replace('<a ', '<button type="button" ', 1).replace(' href="#"', '', 1).replace('</a>', '</button>')


def render(title: str, body: str, nav: str, who, note: str) -> str:
    assert_no_surface_styles(body)
    return _page(title, body + CSS + f'<style>{ws_prims.PRIM_CSS}</style>', nav, who, note)


def message(state: str) -> tuple[str, str]:
    """The title and sentence of a message page: the API's own (handler.go) or the static page's (b-unavailable.astro)."""
    if state == 'unavailable':
        astro = (ROOT / 'web/src/pages/b-unavailable.astro').read_text()
        # The page's frontmatter holds its two strings (`const title`, `const sentence`, the sentence possibly split over
        # '...' + '...' parts).
        title = re.search(r"const title = '([^']+)'", astro).group(1)
        parts = re.search(r"const sentence =\s*((?:'[^']*'\s*\+?\s*)+);", astro).group(1)
        return title, ''.join(re.findall(r"'([^']*)'", parts))
    handler = (ROOT / 'api/internal/site/handler.go').read_text()
    msgs = re.findall(r'writeMessage\(w, r, http\.Status\w+, "([^"]+)",\s*"([^"]+)"\)', handler)
    return msgs[0] if state == 'missing' else msgs[1]


def message_page(state: str) -> str:
    """The title band, then the sentence and the two ways on one framed panel (api/internal/site/page.go messagePage)."""
    title, text = message(state)
    planner = re.search(r'class="\{\{\.ButtonClass\}\}">([^<]+)</a>', (ROOT / 'api/internal/site/page.go').read_text()).group(1)
    # A missing build closes its sentence with the ask; a failure on our side does not.
    ask = f' {e(PROPOSED["askSender"])}' if state == 'missing' else ''
    panel = (f'<div class="plate framed" data-region="{REGION["plate"]}" style="padding:22px 24px"><p style="margin:0">{e(text)}{ask}</p>'
             f'<div class="acts" style="margin-top:16px">{Button(e(planner), primary=True)}{r(PROPOSED["guideLink"])}</div></div>')
    if state == 'unavailable':
        # The static page fills the frame: the panel the frame's width, then the 404's Pick your class (NotFoundClassPicker).
        # ws_pages.PAGE_CSS carries the 404's own main padding (its <main> has pb-(--section-gap)); this page's main has none.
        body = (PageHeader(e(title)) + Page('ledger', panel + f'<div class="section">{ws_pages.class_picker()}</div>') + ws_pages.PAGE_CSS
                + f'<style>{main_foot_padding()}</style>')
    else:
        body = PageHeader(e(title)) + PageForm(panel)
    return render(f'{title} · Forever Sixty', body, '', None, f'/b/:id mock, {state}: the API message page (api/internal/site/handler.go, page.go messagePage).')


def shared_page(state: str) -> str:
    """The API page mounting the planner read-only: the head, the shared-link note, the trees, the rail and the point order."""
    WP = ws_planner
    key, title, send_key, views = SHARED[state]
    st = WP.S[key]
    h1 = title or f'{st["race"]} {st["className"]}'
    split = '/'.join(str(x) for x in st['split'])
    # `Shared by {name}` only when the share record names the sharer; the record carries no sharer today.
    meta = [e(SH['meta']), e(st['meta']), e(split), e(SH['views'][str(views)])]
    head = PageHeader(e(h1), CLASS_COLOR[st['cls']], crest_img(st['cls'], 56), meta, WP.answer(st))
    send = WP.F['send'][send_key] if send_key else None
    # The shared-link line at the reading measure, as the built planner sets its note line.
    note = (f'<div class="pc" style="padding-top:16px"><div data-region="{REGION["notes"]}" style="max-width:var(--measure-reading)">'
            f'<p class="notice neutral">{e(SH["note"])} {action_button(e(SH["fork"]))}</p></div></div>')
    plate = WP.TalentEditor(WP.trees(st, readonly=True), max(range(3), key=lambda i: st['split'][i]), WP.tree_foot({**st, 'spent': 0}))
    main = WP.Ordered(plate, 1, span=True)
    # Point order full width under the trees and the rail (the planner's `below`); on a phone after the trees.
    below = WP.Ordered(WP.order(st), 1, span=True)
    # Another class's build says so in one plain line above Copy for the game, inside the rail. The page's own rail order:
    # the guide build first in the markup, In the game placed first by its order (Planner.svelte).
    rail = WP.Ordered(WP.compare(st, readonly=True, heading=SH['guideBuild']), 3) + WP.Ordered(WP.in_game(st, send, plain_block=True), 2)
    # The planner's head answer is as wide as its points and link (PlannerAnswer); the API page's main holds no bottom pad.
    body = (head + note + WP.Page('workbench', main, rail, below=below) + WP.PAGE_CSS
            + '<style>@media(min-width:900px){.head .ans[data-region]{min-width:0}}.pc:has(>.layout-wb){padding-bottom:0}</style>')
    who = VIEWER if send_key else None
    return render(f'{h1} · {split} · Forever Sixty', body, 'Tools', who, f'/b/:id mock ({state}): the API page mounting the planner read-only. Data: planner-facts.json ({key}).')


PAGES = {('web-b' if s == 'shared' else f'web-b-{s}'): (lambda s=s: shared_page(s)) for s in SHARED}
PAGES |= {f'web-b-{s}': (lambda s=s: message_page(s)) for s in MESSAGES}


if __name__ == '__main__':
    if sys.argv[1:2] == ['--list']:
        print(' '.join(PAGES))
    else:
        only = sys.argv[1:]
        bad = [n for n in only if n not in PAGES]
        if bad:
            sys.exit(f'ws_shared_build.py: no such mock: {" ".join(bad)} (see --list)')
        for name, fn in PAGES.items():
            if not only or name in only:
                print(write(f'{name}.html', fn()))
