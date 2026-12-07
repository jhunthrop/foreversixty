"""Web-layout mock: the talent planner (/planner), composed ONLY from ws_prims primitives.

Spec: design/specs/2026-11-08-planner.md. Every talent, tree, rank, description, arrow, point order, compare line and
string is read from design/mocks/data/planner-facts.json, which design/mocks/planner_facts.mjs writes by running the
planner's own models (lib/planner/*, its copy modules) on build 1.60.1.70790. Typed in: the saved link id and the layout.
Rulings 0A (2026-11-08) applied; round 5 (lane P7) puts it on the directions mock b2-planner: panels, the framed Talents panel,
and the head's points with Sim this build (the simulator owns the numbers).

  node design/mocks/planner_facts.mjs && python3 design/mocks/ws_planner.py
  python3 design/mocks/ws_planner.py [mock ...]                 (every mock, or just those named)
  node design/mocks/ws_shoot.mjs <mock> 390,1440,1920,2000     (each name in `python3 design/mocks/ws_planner.py --list`)
  python3 design/mocks/ws_planner.py compare <before dir>        (before/after sheets; before: shoot_planner_before.mjs)
FS_PLANNER_FACTS and FS_MOCK_OUT point the generator elsewhere (a parity spec's test-time render).
"""
import base64
import json
import os
import sys
from html import escape
from pathlib import Path

from mocklib import CLASS_COLOR, ROOT
from ws_prims import (Button as _Button, ClassPicker, CodeField, Figure, Link, Notice, OrderSlot, Ordered, Page, PageHeader, PointOrder, Row, Rows,
                      Section, Skeleton, Switch, Tag, TalentCell2, TalentEditor, TalentTip, TextFor, build_page, control_bar, crest_img,
                      icon, sel, REGION)



def Button(label: str, primary: bool = False, small: bool = False) -> str:
    """The system Button as the build renders it, a <button> (ws_prims draws an <a>): the parity gate counts roles."""
    return _Button(label, primary, small).replace('<a ', '<button type="button" ', 1).replace(' href="#"', '', 1).replace('</a>', '</button>')


def ActionLink(label: str) -> str:
    """A link-styled action (Reset…): a <button> in the build, as every action that navigates nowhere."""
    return f'<button type="button" class="link">{label}</button>'


def Field(placeholder: str, label: str = '') -> str:
    """The system Field's input as the build renders it (a textbox), its placeholder muted."""
    return f'<input class="field" type="text" placeholder="{placeholder}" aria-label="{label}">'


# Round 5 (lane P7, directions mock b2-planner): every section is a Section panel, the heading inside its Plate (web ui/Section
# `panel`), the workbench sets them as panels (ui/Page `panels`), and the trees sit in the framed "Talents" panel (ui/TalentEditor
# `title`, `frame`).
_Section, _Page, _TalentEditor = Section, Page, TalentEditor


def Section(*args, **kw) -> str:
    kw.setdefault('panel', True)
    return _Section(*args, **kw)


def Page(layout: str, main: str = '', rail: str = '', sticky_rail: bool = False, below: str = '') -> str:
    return _Page(layout, main, rail, sticky_rail, panels=layout == 'workbench', below=below)


def TalentEditor(trees: list[dict], active: int = 0, foot: str = '') -> str:
    return _TalentEditor(trees, active, foot, title=e(P['talentsTitle']), frame='framed')


HERE = Path(__file__).resolve().parent
F = json.loads(Path(os.environ.get('FS_PLANNER_FACTS') or HERE / 'data' / 'planner-facts.json').read_text())
S = F['states']
C = F['copy']
WHO = ('Felsnap', 'hunter', 'Level 34')

# Every string is the committed copy (lib/planner/copy.ts plannerCopy, read through the facts); the function keys arrive
# evaluated per state (points_unit, planned_line, order_rows, next_point, level_line, the notes).
P = C['planner']


def e(t) -> str:
    return escape(str(t), quote=False)


def r(t) -> str:
    return f'{e(t)} &rsaquo;'


_art: dict[str, str] = {}


def art(bg: str) -> str:
    """The client's tree background (data/builds/<build>/trees), as the planner draws it behind the grid."""
    if bg not in _art:
        p = ROOT / 'data/builds' / F['build'] / 'trees' / f'{bg}.webp'
        _art[bg] = 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode() if p.exists() else ''
    return _art[bg]


STATE = {'avail': 'avail', 'part': 'part', 'max': 'max', 'lock': 'lock'}   # lib/ui/talent-tree cellState


def trees(st: dict, compare: bool = True, hover: int | None = None, focus: int | None = None, readonly: bool = False) -> list[dict]:
    """The facts' trees as TalentEditor columns. A cell's state is the facts' own (cellState, with decision P3 at a character's
    level cap); a cell holding points past the character's level carries the planned mark (ruling P4)."""
    diff = set(st['compare']['differs']) if compare and st.get('compare') and st['spent'] else set()
    out = []
    for t in st['trees']:
        cells = []
        for c in t['cells']:
            extra = ' '.join(x for x in ['hov' if c['id'] == hover else ('fv' if c['id'] == focus else ''), 'plan' if c['planned'] else ''] if x)
            name = c['name'] + (f', {st["planned_cell"]}' if c['planned'] else '')
            cells.append((c['tier'], c['column'], TalentCell2(icon(c['icon'], 48), name, c['rank'], c['max'], STATE[c['state']], c['id'] in diff, extra)))
        reset = '' if readonly or not t['points'] else f'<button type="button" class="trs" aria-label="Reset {e(t["name"])}">{e(P["resetTree"])}</button>'
        out.append({'name': t['name'], 'icon_html': icon(t['icon'], 28), 'points': t['points'], 'art_src': art(t['background']), 'reset': reset,
                    'cols': t['columns'], 'tiers': t['tiers'], 'viewbox': t['viewBox'], 'connectors': [(x['d'], x['met']) for x in t['connectors']], 'cells': cells})
    return out


def tree_foot(st: dict, status: str = '', status_tone: str = '', reset_open: bool = False) -> str:
    s = f'<p class="st2{" " + status_tone if status_tone else ""}" role="status" aria-live="polite">{e(status)}</p>'
    if reset_open:
        rs = f'<span class="t-small">{e(P["resetAsk"])}</span>{Button(e(P["resetYes"]), small=True)}{Button(e(P["resetNo"]), small=True)}'
    else:
        rs = ActionLink(e(P['reset'])) if st['spent'] else ''
    src = f'<span class="t-small"{" style=\"visibility:hidden\"" if status else ""}>{e(C["tree_source"])}</span>'
    return f'<div class="pl-foot-l">{s}{src}</div><span class="rs">{rs}</span>'


def answer(st: dict, loading: bool = False) -> str:
    """The head answer (PlannerAnswer): the points spent of those there are, any planned past the level, then Sim this build. The
    planner owns the talents and the simulator the numbers (one job per page): no sim figure here, the link carries the build."""
    if loading:
        return f'<div class="ans-box pl-ans ld">{Skeleton(150, 68)}</div>'
    pts = Figure(str(min(st['spent'], st['available'])), unit=e(st['points_unit']))
    planned = f'<span class="t-small">{e(st["planned_line"])}</span>' if st['planned_line'] else ''
    # `Sim this build` holds its line while nothing is spent (hidden, not removed).
    sim = Link(r(C['sim']['simThisBuild'])) if st['spent'] else Link(r(C['sim']['simThisBuild'])).replace('<a ', '<a aria-hidden="true" tabindex="-1" style="visibility:hidden" ', 1)
    return f'<div class="ans-box pl-ans">{pts}{planned}{sim}</div>'


def head(st: dict, signed: bool, origin: str = '', loading: bool = False) -> str:
    """PageHeader: crest, "{Class} talents" in the class colour, the meta line, the lead; the answer: the points and Sim this build."""
    cls = st['cls']
    ans = answer(st, loading)
    meta = [e(st['meta'])] + ([f'<span class="gold">{e(origin)}</span>'] if origin else [])
    # The lead under the title (seo-fix 2026-11-10): what the planner does, every state.
    return PageHeader(e(st['title']), CLASS_COLOR[cls], crest_img(cls, 56), meta, ans, lead=e(C['planner']['lead']))


def bar(st: dict, open_m: bool = False) -> str:
    picks = ClassPicker([(crest_img(c['slug'], 22), c['name'], c['slug'] == st['cls']) for c in F['classes']])
    race = sel(e(st['race']))
    return control_bar([('Class', picks), ('Race', race)], f'{e(st["className"])} &middot; {e(st["race"])}', '', open_m=open_m, label='Planner choices')


def notes(text: str, short: str = '') -> str:
    """The one note line. `short`: the same note on a phone, one line (ruling: the arrival note)."""
    if not text:
        return ''
    body = TextFor(e(text), e(short)) if short else e(text)
    # The region is the note in the page column (the built Notice sits inside the column's inset).
    return f'<div class="pc"><div data-region="{REGION["notes"]}" class="pl-notes"><p class="notice neutral">{body}</p></div></div>'


def compare(st: dict, confirm: bool = False, loaded: str = '', readonly: bool = False, heading: str = '') -> str:
    b, cmp = st['band'], st['compare']
    b = {**b, 'heading': heading} if heading else b
    if cmp is None:
        return Section(e(b['heading']), f'<p class="t-small pl-pad">{e(b["none"])}</p>')
    s = cmp['status']
    if cmp['kind'] == 'matches':
        line = f'<p class="pl-line">{Tag(e(cmp["line"]), "kill")}</p>'
    elif cmp['kind'] == 'sentence':
        line = f'<p class="pl-line">{e(cmp["line"])}</p>'
    else:
        line = f'<p class="pl-line"><b class="gold num">{s["count"]}</b> {e(cmp["line"])}</p>'
    beyond = (f'<p class="t-small">{e(cmp["beyond"])}</p>' if cmp['beyond'] else '')
    if confirm:
        acts = f'<p class="t-small">{e(C["band"]["loadConfirmMessage"])}</p><div class="pl-acts">{Button(e(C["band"]["loadConfirmProceed"]))}{Button(e(C["band"]["loadConfirmCancel"]))}</div>'
    else:
        see = Button(e(C['band']['seeWhatDiffers'])) if s['kind'] == 'differs' else ''
        acts = f'<div class="pl-acts">{"" if readonly else Button(e(b["load"]))}{see}</div>'
    ld = f'<p class="t-small">{e(loaded)}</p>' if loaded else ''
    gear = f'<p class="pl-gear">{Link(r(C["band"]["bestInSlotList"]))}</p>'
    return Section(e(b['heading']), f'<div class="pl-sec">{line}{beyond}{acts}{ld}{gear}</div>')


def part(title: str, body: str) -> str:
    """One part of the take-it-with-you plate (planner/PlannerPart.svelte): a hairline, a small heading, the body."""
    return f'<div class="pl-part"><h3 class="pl-part-h">{title}</h3>{body}</div>'


def in_game(st: dict, send: dict | None, copy_state: str = 'idle', plain_block: bool = False, parts: str = '') -> str:
    """The addon handoff. send: a sendActionFor result (signed in) or None (signed out: Copy for the game is the primary)."""
    copy_label = {'idle': C['addon']['copyForGame'], 'copied': C['addon']['copiedForGame'], 'failed': C['addon']['copyForGame']}[copy_state]
    # Q6: signed in, Send is the gold primary and Copy sits under it; Copy is the primary signed out or on another class's build.
    # h-audit 2026-11-09: no Copy for the game until a point is spent (a dim button read as unstyled).
    copy_btn = Button(e(copy_label), primary=send is None or bool(send.get('otherClass'))) if st['spent'] else ''
    failed = ''
    if copy_state == 'failed':
        failed = f'<p class="t-small" role="status">{e(C["addon"]["copyFailed"])}</p>{CodeField("FSB1:hunter:5/005005201/500230230050222151", label=C["addon"]["buildCodeLabel"], short=True)}'
    body = ''
    if send is not None and plain_block and send.get('otherClass'):
        # Ruling MUST 5 (premium round): another class's build is one plain line above Copy for the game.
        body += f'<p class="pl-line">{e(send["label"])}</p>' + (f'<div class="pl-acts">{copy_btn}</div><p class="t-small">{Link(e(P["pasteHint"]) + " &rsaquo;")}</p>' if copy_btn else '') + failed
    elif send is not None:
        btn = Button(e(send['label']), primary=not send.get('otherClass')).replace('class="btn', 'class="btn is-off' if send.get('disabled') else 'class="btn', 1)
        sec = send.get('secondary') or {}
        sec_btn = Button(e(sec['label'])) if sec.get('testid') == 'planner-send-cancel' else ''
        note = ''
        if send.get('note'):
            n = send['note']
            tone = {'muted': 'muted', 'ok': 'kill', 'error': 'wipe'}[n['tone']]
            link = f' {Link(r(n["link"]["label"]))}' if n.get('link') else ''
            role = ' role="alert"' if n['tone'] == 'error' else ' role="status"'
            note = f'<p class="pl-note {tone}"{role}>{e(n["text"])}{link}</p>' + (f'<p class="t-small">{e(n["detail"])}</p>' if n.get('detail') else '')
        body += f'<div class="pl-acts">{btn}{sec_btn}</div>{note}'
        body += (f'<div class="pl-acts">{copy_btn}</div><p class="t-small">{Link(e(P["pasteHint"]) + " &rsaquo;")}</p>' if copy_btn else '') + failed
    if send is not None:
        # Signed in, the one Install the addon link (lib/addon/install-link.ts) closes the handoff.
        body += f'<p>{Link(e(C["install_addon"]["label"]) + " &rsaquo;")}</p>'
    else:
        body += (f'<div class="pl-acts">{copy_btn}</div><p class="t-small">{Link(e(P["pasteHint"]) + " &rsaquo;")}</p>' if copy_btn else '') + failed
        # With Import under it, Import's own line carries the addon link (h-audit 2026-11-09).
        body += '' if parts else f'<p>{Link(r(C["cta"]["getAddonAndCompanion"]))}</p>'
    return Section(e(P['inGameTitle']), (f'<div class="pl-sec">{body}</div>' if body else '') + parts)


def share_body(st: dict, mode: str = 'idle') -> str:
    """Share this build: title, Share, Copy as text, the sim on the card. mode: idle | confirm | saved | failed | ratelimit."""
    title = f'<label class="pl-field"><span class="t-label">{e(P["shareTitleLabel"])}</span>{Field(e(P["shareTitlePlaceholder"]), e(P["shareTitleLabel"]))}</label>'
    off = st['spent'] == 0
    share_btn = Button(e(P['share'])).replace('class="btn', 'class="btn is-off' if off else 'class="btn', 1)
    body = f'<div class="pl-acts pl-end">{title}{share_btn}</div>'
    body += f'<div class="pl-acts">{Button(e(P["copyAsText"]))}</div>'
    body += Switch(e(C['sim']['includeSimOnCard']), on=mode != 'nosim', disabled=off)
    if mode == 'confirm':
        items = ''.join(f'<li>{e(x)}</li>' for x in st['share_fields'] + [P['shareFieldSim']])
        body += (f'<div class="pl-confirm" role="group" aria-label="{e(P["shareConfirmTitle"])}"><p class="strong">{e(P["shareConfirmTitle"])}</p><p class="t-small">{e(P["shareConfirmIntro"])}</p>'
                 f'<ul class="pl-list t-small">{items}</ul><div class="pl-acts">{Button(e(P["shareConfirmProceed"]))}{Button(e(P["shareConfirmCancel"]))}{Button(e(P["shareConfirmCopyUnsaved"]))}</div></div>')
    elif mode == 'saved':
        body += (f'<div class="pl-confirm"><div class="pl-acts"><a class="pl-url" href="#">foreversixty.gg/b/k7Qm2xa</a>{Button(e(P["copyLink"]), small=True)}</div>'
                 f'<p class="t-small">{e(C["sim_done"])}</p></div>')
    elif mode in ('failed', 'ratelimit'):
        msg = C['save_failed'] if mode == 'failed' else C['rate_limit']
        body += f'<div class="pl-confirm" role="alert"><p class="wipe">{e(msg)}</p><div class="pl-acts">{Button(e(P["retry"]), small=True)}</div></div>'
    return f'<div class="pl-sec">{body}</div>'


def share(st: dict, mode: str = 'idle') -> str:
    return Section(e(P['shareTitle']), share_body(st, mode))


def importer_body(st: dict, mode: str = 'idle') -> str:
    A = C['addon']
    text = {'idle': A['importPlaceholder'], 'bad': 'FS9:nope', 'switch': 'FS1:1.60.1.70790:priest:human:00500503103/…'}[mode]
    field = CodeField(text, placeholder=mode == 'idle', bad=mode == 'bad', label=A['importTitle'])
    msg = ''
    if mode == 'bad':
        msg = f'<p class="pl-note wipe" role="alert">{e(F["notes"]["invalid"])}</p>'
    elif mode == 'switch':
        msg = f'<p class="pl-note muted" role="status">{e(A["importSwitching"])}</p>'
    imp = Button(e(A['importAction'])).replace('class="btn', 'class="btn is-off' if mode == 'idle' else 'class="btn', 1)
    body = f'{field}<div class="pl-acts">{imp}</div>{msg}<p class="t-small">{e(A["importNoExport"])} {Link(r(A["importGetAddon"]))}</p>'
    return f'<div class="pl-sec">{body}</div>'


def importer(st: dict, mode: str = 'idle') -> str:
    return Section(e(C['addon']['importTitle']), importer_body(st, mode))


def order(st: dict) -> str:
    """Point order: the planner's own rows (lib/planner/point-order.ts pointOrderRows, through the facts): rows of ten levels, a
    socket per level, the next point's socket gold; past a character's level the points read as planned ahead, then the spec
    guide's order fills the rest, dimmed (`ahead`), under the level line."""
    view = st['order_view']
    kinds = {'spent': '', 'planned': 'pl', 'ahead': 'ah', 'empty': 'em', 'next': 'nx'}
    rows = []
    for row in view['rows']:
        slots = []
        for slot in row['slots']:
            kind = kinds[slot['kind']]
            if kind in ('em', 'nx'):
                slots.append(OrderSlot(name=slot['name'], kind=kind))
            else:
                slots.append(OrderSlot(icon(slot['iconSrc'], 36), slot['name'], str(slot['rank']), kind))
        rows.append((e(row['label']), slots))
    preview = not st['points'] and any(slot['kind'] == 'ahead' for row in view['rows'] for slot in row['slots'])
    if st['points']:
        body = PointOrder(rows, view['capAfter'], e(view['capText']), markers=P['orderMarkers'])
    elif preview:
        body = PointOrder(rows, view['capAfter'], e(view['capText']), markers=P['orderMarkers'])
    else:
        body = f'<p class="t-small pl-pad">{e(P["noPointsYet"])}</p>'
    return Section(e(st['preview_line']) if preview else e(P['pointOrderTitle']), body)


def guide_builds(st: dict) -> str:
    """Guide builds as build vs guide (GuideBuilds.svelte): the spec icon, name, build and split; the build on screen carries
    Loaded, every other row its points off, the split's change and the first talent it lacks."""
    def sub(b: dict) -> str:
        tail = Tag(e(P['guideBuildLoaded']), 'gold') if b['current'] else (f'<span class="gb-miss">{e(b["missing"])}</span>' if b.get('missing') else '')
        return f'<span class="gb-sub">{e(b["label"])} &middot; {"/".join(str(x) for x in b["split"])}{tail}</span>'

    def trail(b: dict) -> str:
        if not b.get('off'):
            return ''
        return f'<span class="gb-off"><span class="strong">{e(b["off"])}</span><span class="t-small">{e(b["delta"])}</span></span>'
    rows = [Row(e(b['name']), sub(b), lead=icon(b['icon'], 28) if b.get('icon') else '', trail=trail(b), slim=True)
            for b in st['guide_builds']]
    return Section(e(P['guideBuildsTitle']), Rows(rows, open_=True)) if rows else ''


def planner(key: str, *, signed: str = 'out', send_key: str | None = None, note: str = '', note_short: str = '', origin: bool = False,
            share_mode: str = 'idle', import_mode: str = 'idle', copy_state: str = 'idle', reset_open: bool = False, confirm: bool = False,
            loaded: str = '', open_m: bool = False, status: str = '', status_tone: str = '', active: int | None = None,
            title_note: str = '') -> str:
    st = S[key]
    lead_tree = active if active is not None else max(range(len(st['split'])), key=lambda i: st['split'][i]) if st['spent'] else 0
    plate = TalentEditor(trees(st), lead_tree, tree_foot(st, status, status_tone, reset_open))
    send = F['send'][send_key] if send_key else None
    gb = guide_builds(st)
    # Build vs guide under Point order at main's width (h-audit 2026-11-09).
    # The trees beside the rail, then Point order and Build vs guide full width beneath both (h-audit 2026-11-09).
    main = Ordered(plate, 1, span=True)
    below = Ordered(order(st), 1, span=True) + (Ordered(gb, 4, span=True) if gb else '')
    # One take-it-with-you plate (h-audit 2026-11-09): Share (once a point is spent) and Import as parts of In the game.
    quiet = st['compare'] is not None and st['compare']['kind'] == 'matches' and not confirm and not loaded
    # Import leaves the rail for the full-width row when the level card shows beside a spent build (h-audit 2026-11-09).
    import_below = not quiet and st['spent'] > 0
    parts = ((part(e(P['shareTitle']), share_body(st, share_mode)) if st['spent'] and not import_below else '')
             + ('' if import_below else part(e(C['addon']['importTitle']), importer_body(st, import_mode))))
    # Share and Import join the full-width row too (h-audit 2026-11-09), side by side from 1024.
    below += (Ordered(share(st, share_mode), 7) + Ordered(importer(st, import_mode), 8)) if import_below else ''
    # The level card says nothing when the build matches it (the guide row's Loaded tag says so).
    rail = ('' if quiet else Ordered(compare(st, confirm, loaded), 2)) + Ordered(in_game(st, send, copy_state, parts=parts), 5)
    # Ruling MUST 1: the build's origin is said once; the gold origin line drops whenever the note shows.
    body = (head(st, signed != 'out', st.get('origin', '') if origin and not note else '') + bar(st, open_m) + notes(note, note_short)
            + Page('workbench', main, rail, below=below) + PAGE_CSS)
    who = WHO if signed == 'in' else None
    return build_page(f'{st["title"]} · Forever Sixty', body, 'Tools', who,
                      f'Planner mock ({key}). Data: planner-facts.json (lib/planner/* on build {F["build"]}). {title_note} Spec: design/specs/2026-11-08-planner.md.')


def loading_page(failed: bool = False) -> str:
    st = S['empty']
    if failed:
        # Spec 5.1: the failed state draws no rail sections.
        inner = (f'<div class="pl-err" role="alert"><p class="strong">{e(C["load_failed"])}</p><p class="t-small">{e(C["load_failed_detail"])}</p>'
                 f'<div class="pl-acts">{Button(e(P["retry"]))}</div></div>')
    else:
        # The opening class's tree art paints in the server render (the page's largest paint), in the Plate's reserved
        # height: the ready trees' (spec 5.2).
        inner = '<div class="pl-skel" role="status" aria-busy="true" aria-label="Loading talent data">' + ''.join(
            f'<div class="pl-skt">{Skeleton(180, 24)}<img class="pl-art" src="{art(t["background"])}" alt="" width="216" height="384"></div>'
            for t in st['trees']) + '</div>'
    plate = Section(e(P['talentsTitle']), inner, frame='framed', flush=True)
    rail_sk = lambda t: Section(t, f'<div class="pl-sec">{Skeleton(260, 20)}{Skeleton(200, 44)}</div>')
    main = Ordered(plate, 1, span=True)
    rail = '' if failed else Ordered(rail_sk(e(st['band']['heading'])), 2) + Ordered(rail_sk(e(P['inGameTitle'])), 3)
    body = head(st, False, loading=not failed) + bar(st) + Page('workbench', main, rail) + PAGE_CSS
    return build_page('Warrior talents · Forever Sixty', body, 'Tools', None, f'Planner mock ({"error" if failed else "loading"}). Spec: design/specs/2026-11-08-planner.md.')


def states_page() -> str:
    g = S['guide']
    blocks = []
    def block(t, html):
        blocks.append(f'<section class="st-b"><h2 class="t-h3">{t}</h2>{html}</section>')
    t2 = g['trees'][2]
    pick = lambda name: next(c for t in g['trees'] for c in t['cells'] if c['name'] == name)
    prog = S['progress']
    pc = {c['state']: c for t in prog['trees'] for c in t['cells']}
    cells = ''.join(f'<span class="st-c">{TalentCell2(icon(c["icon"], 48), c["name"], c["rank"], c["max"], STATE[k], extra=x)}<span class="t-small">{lab}</span></span>'
                    for k, x, lab, c in [('avail', '', 'Can spend (0 of n)', pc['avail']), ('part', '', 'Partial', pc['part']), ('max', '', 'Maxed', pc['max']),
                                         ('lock', '', 'Locked', pc['lock']), ('avail', 'hov', 'Hover', pc['avail']), ('avail', 'fv', 'Focus-visible', pc['avail']),
                                         ('avail', 'act', 'Active (pressed)', pc['avail'])])
    cells += f'<span class="st-c">{TalentCell2(icon(pc["part"]["icon"], 48), pc["part"]["name"], pc["part"]["rank"], pc["part"]["max"], "part", True)}<span class="t-small">Differs from the band build</span></span>'
    cells += f'<span class="st-c">{TalentCell2("<span class=\"ic\"></span>", "Missing icon", 0, 3, "avail")}<span class="t-small">Icon missing: the dark socket</span></span>'
    block('Talent cell: every state (the game&rsquo;s colours, decision P2; 48 px, 44 below 768, 56 from 1760)', f'<div class="st-row tt-trees" data-size="lg">{cells}</div>')
    lk = pc['lock']
    av = pc['avail']
    block('Talent tooltip: hover or focus (150 ms); a locked talent names what it needs; after a band load, the band&rsquo;s rank',
          '<div class="st-row">' + TalentTip(av['name'], av['rank'], av['max'], av['now'], av['next']) + TalentTip(lk['name'], 0, lk['max'], '', lk['next'], lk['refusal'])
          + TalentTip(pc['part']['name'], pc['part']['rank'], pc['part']['max'], pc['part']['now'], pc['part']['next'], band=F['band_tip']) + '</div>')
    block('Status line under the trees (role="status"): every refusal, read from the real talents', '<div class="st-stack">' + ''.join(
        f'<p class="pl-note wipe">{e(x)}</p>' for x in F['refusals'].values()) + '</div>')
    sends = ''
    for k, lab in [('signed_out', 'Signed out'), ('empty', 'Signed in, nothing spent'), ('idle', 'Ready'), ('sending', 'Sending'), ('sent', 'Sent'), ('others', 'Another player&rsquo;s build'),
                   ('confirming', 'Asking first'), ('other_class', 'Another class&rsquo;s build'), ('nodevice', 'No companion yet'), ('signin', 'Session expired (401)'),
                   ('failed', 'Failed'), ('refused', 'Refused by the site')]:
        s = F['send'][k]
        sends += f'<div class="st-cell"><span class="t-label">{lab}</span>{in_game(g, None if k == "signed_out" else s)}</div>'
    block('In the game: every send state (sendActionFor on Felsnap), and Copy for the game', f'<div class="st-grid">{sends}</div>')
    block('Copy for the game: copied (3 s), then the clipboard refused', '<div class="st-grid">' + f'<div class="st-cell">{in_game(g, None, "copied")}</div><div class="st-cell">{in_game(g, None, "failed")}</div></div>')
    block('Level build: the load confirm (a build in progress), covers fewer points than the character has (loaded), matches, a named difference', '<div class="st-grid">'
          + f'<div class="st-cell">{compare(prog, confirm=True)}</div><div class="st-cell">{compare(S["you"], loaded=F["felsnap"]["loaded_line"])}</div>'
          + f'<div class="st-cell">{compare(S["holy"])}</div><div class="st-cell">{compare(g)}</div></div>')
    block('Share: the confirm, saved, failed, rate limited; nothing spent (Share off)', '<div class="st-grid">' + ''.join(f'<div class="st-cell">{share(g, m)}</div>' for m in ('confirm', 'saved', 'failed', 'ratelimit'))
          + f'<div class="st-cell">{share(S["empty"])}</div></div>')
    block('Import from addon: empty, a code for another class (the planner switches), an unreadable code', '<div class="st-grid">' + ''.join(f'<div class="st-cell">{importer(g, m)}</div>' for m in ('idle', 'switch', 'bad')) + '</div>')
    block('Head answer: unfinished build, finished, planned past the level, loading (reserved)', '<div class="st-grid">'
          + f'<div class="st-cell">{answer(S["progress"])}</div><div class="st-cell">{answer(g)}</div><div class="st-cell">{answer(S["you_cap"])}</div>'
          + f'<div class="st-cell">{answer(g, loading=True)}</div></div>')
    block('Plate foot: Reset asks first', f'<div class="st-foot">{tree_foot(g, reset_open=True)}</div>')
    block('Phone tree tabs (below 768): Survival open', TalentEditor(trees(g), 2, '')[:0] + f'<div class="st-tabs">{TalentEditor(trees(g), 2)}</div>')
    body = '<div class="pc" style="padding-top:24px"><h1 class="t-title">Planner: element states</h1></div>' + Page('ledger', f'<div class="statesheet">{"".join(blocks)}</div>') + PAGE_CSS
    return build_page('Planner states', body, 'Tools', WHO, 'Planner states sheet; data as the planner mocks.')


PAGE_CSS = '''<style>
/* page-level layout only (no surfaces): the answer's figures, rail section spacing, rows of actions */
@media(min-width:900px){.ans-box.pl-ans{min-width:0;min-height:0}}
.pc:has(>.layout-wb){padding-bottom:var(--section-gap)}
.pc:has(>.pl-notes){padding-top:16px}.pl-notes{max-width:var(--measure-reading)}.pl-notes .notice{padding-top:4px;color:var(--text)}
.pl-foot-l{flex:1 1 auto;display:grid;min-width:0}.gb-sub{display:inline-flex;flex-wrap:wrap;align-items:center;gap:2px 8px}.pl-foot-l>*{grid-area:1/1;align-self:center}
@media(max-width:767px){main .btn.sm{height:44px}}

.pl-sec{display:flex;flex-direction:column;gap:12px;padding-top:2px}.pl-pad{padding-top:2px}
.gb-off{display:flex;flex-direction:column;align-items:flex-end;font-size:13px;line-height:18px;white-space:nowrap}.gb-off>span{line-height:18px}.gb-miss{flex-basis:100%}
.pl-part{margin-top:16px;padding-top:16px;border-top:1px solid var(--line-soft)}.pl-chips{display:flex;flex-wrap:wrap;gap:6px}.pl-part:first-child{margin-top:0;padding-top:0;border-top:0}.pl-part-h{margin:0 0 10px;font:600 15px/20px var(--font-body);color:var(--strong)}
.pl-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.pl-acts.pl-end{align-items:flex-end}
.pl-line{font-size:15px;line-height:22px}.pl-note{font-size:14px;line-height:20px}.pl-note.muted{color:var(--muted)}
.pl-gear{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding-top:10px;border-top:1px solid var(--line-soft)}
.pl-field{display:flex;flex-direction:column;gap:6px;flex:1;min-width:180px}.pl-field .field{height:44px}
.pl-confirm{display:flex;flex-direction:column;gap:10px;padding:12px 0;border-top:1px solid var(--line-soft)}
.pl-list{list-style:disc;padding-left:20px}.pl-url{font:600 14px/20px var(--font-body);color:var(--gold);overflow-wrap:anywhere}
.pl-skel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;padding:16px 20px;min-height:523px}
@media(min-width:768px){.pl-skel{min-height:517px}}@media(min-width:1280px){.pl-skel{min-height:521px}}@media(min-width:1760px){.pl-skel{min-height:589px}}
.pl-art{display:block;max-width:100%;height:384px;object-fit:cover;border-radius:4px;opacity:.5}.pl-skt{display:flex;flex-direction:column;align-items:center;gap:14px}
@media(max-width:767px){.pl-skel{grid-template-columns:minmax(0,1fr)}.pl-skt+.pl-skt{display:none}}
.pl-err{display:flex;flex-direction:column;gap:8px;padding:20px;min-height:523px}
@media(min-width:768px){.pl-err{min-height:517px}}@media(min-width:1280px){.pl-err{min-height:521px}}@media(min-width:1760px){.pl-err{min-height:589px}}
@media(max-width:767px){.cbar .pc{padding-block:0;min-height:0}}
.statesheet{display:grid;gap:40px}.st-b>h2{margin-bottom:12px}.st-row{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
.st-c{display:flex;flex-direction:column;align-items:center;gap:10px;width:120px;text-align:center}
.st-grid{display:grid;gap:24px 40px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}.st-cell{display:flex;flex-direction:column;gap:6px;min-width:0}
.st-stack{display:flex;flex-direction:column;gap:6px}.st-foot{max-width:900px}.st-foot .tedit-f{border-top:0;padding-inline:0}
.st-tabs{max-width:390px}.st-tabs .tedit-tabs{display:flex}.st-tabs .tedit-tree:not(.on){display:none}.st-tabs .tedit-cols{grid-template-columns:minmax(0,1fr)}.st-tabs .tedit-tree{border-left:0!important}
</style>'''


LINKED = dict(note=F['notes']['linked'], note_short=F['notes']['linked_short'], origin=True)
# The guide's own link names its spec: the build arrives in the guide's levelling order with no note line (h-audit 2026-11-09).
# The build drops the origin line whenever a code note is set, shown or not (Planner.svelte originLine).
GUIDE_NOTE: dict = {} if F['notes']['guide_reached'] else LINKED

PAGES = {
    'web-planner': lambda: planner('empty'),
    'web-planner-class': lambda: planner('hunter_empty'),
    'web-planner-progress': lambda: planner('progress'),
    'web-planner-guide': lambda: planner('guide', **GUIDE_NOTE),
    'web-planner-holy': lambda: planner('holy', **LINKED),
    'web-planner-fire': lambda: planner('fire', **LINKED),
    'web-planner-you': lambda: planner('you', signed='in', send_key='idle', note=F['felsnap']['loaded_line']),
    # Felsnap's own 25 points loaded from the character (web/tests/e2e/fixtures/planner/me-34-talents.json), then two clicks planned
    # past level 34 (decision P4).
    'web-planner-you-cap': lambda: planner('you_cap', signed='in', send_key='idle', note=F['notes']['reconstructed']),
    'web-planner-you-empty': lambda: planner('you_empty', signed='in', send_key='empty'),
    'web-planner-other': lambda: planner('holy', signed='in', send_key='other_class', **LINKED),
    'web-planner-invalid': lambda: planner('invalid', note=F['notes']['invalid']),
    'web-planner-share': lambda: planner('guide', share_mode='confirm', **GUIDE_NOTE),
    'web-planner-loading': lambda: loading_page(),
    'web-planner-error': lambda: loading_page(True),
    'web-planner-bar': lambda: planner('progress', open_m=True),
    'web-planner-states': states_page,
}


def compare_sheets(before: Path) -> None:
    import ws_compose
    ws_compose.BEFORE = before
    for name, live, mock in [('planner', 'planner-out', 'web-planner'), ('planner-guide', 'planner-guide', 'web-planner-guide'), ('planner-you', 'planner-in', 'web-planner-you')]:
        for w, sc in ((1440, .5), (1920, .42), (2000, .4), (390, .8)):
            if (before / f'{live}-{w}.png').exists():
                print(ws_compose.compose(name, live, mock, w, sc, max_h=6000))


if __name__ == '__main__':
    if sys.argv[1:2] == ['--list']:
        print('\n'.join(PAGES))
    elif sys.argv[1:2] == ['compare']:
        compare_sheets(Path(sys.argv[2]))
    else:
        only = sys.argv[1:]
        bad = [n for n in only if n not in PAGES]
        if bad:
            sys.exit(f'ws_planner.py: no such mock: {" ".join(bad)} (see --list)')
        from ws_lib import write
        for name, fn in PAGES.items():
            if not only or name in only:
                print(write(f'{name}.html', fn()))
