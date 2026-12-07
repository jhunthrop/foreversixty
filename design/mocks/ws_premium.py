"""Web-layout mocks: /account, composed ONLY from ws_prims.

Spec: design/specs/2026-11-08-premium-account.md. Data and copy are read at render time, never retyped:
  - design/mocks/data/premium-facts.json (node design/mocks/premium_facts.mjs): the account, Discord and guild copy modules,
    and the account page's models evaluated on one account per state at 2026-11-08T10:00Z, UTC.

  node design/mocks/premium_facts.mjs && python3 design/mocks/ws_premium.py
  for p in $(python3 design/mocks/ws_premium.py --list); do node design/mocks/ws_shoot.mjs $p 390,1440,1920,2000; done
FS_PREMIUM_FACTS and FS_MOCK_OUT point the generator elsewhere (a parity spec's test-time render).
"""
import json
import os
import sys
from html import escape
from pathlib import Path

from mocklib import CLASS_COLOR
import ws_prims
from ws_prims import (Button as _Button, Emblem, EmptyFill, Facts, Figure, Link, Page, PageForm, PageHeader, Plate, Row, Rows, RowsSlim, Section, Skeleton, Switch, Tag, assert_no_surface_styles,
                      crest_img, sel, write)
from ws_lib import page as _page

HERE = Path(__file__).resolve().parent
F = json.loads(Path(os.environ.get('FS_PREMIUM_FACTS') or HERE / 'data' / 'premium-facts.json').read_text())
CK, BB, PB, SRC, GC = F['checkout'], F['billing_block'], F['premium_block'], F['source'], F['guild_checkout']
AP, ACC, CL, DC, DL, DR, NC, CON = F['account_plan'], F['account'], F['characters_copy'], F['devices_copy'], F['discord_link'], F['discord_role'], F['notifications'], F['consent']
A = F['accounts']


def e(t) -> str:
    return escape(str(t), quote=False)


def r(t) -> str:
    return Link(f'{e(t)} &rsaquo;')


def Btn(label: str, primary: bool = False, small: bool = False, tone: str = '', off: bool = False) -> str:
    """The system Button as the build renders an action (a <button>); a navigation stays the <a> ws_prims draws."""
    b = _Button(label, primary, small, tone).replace('<a ', '<button type="button" ', 1).replace(' href="#"', '', 1).replace('</a>', '</button>')
    return b.replace('class="btn', 'aria-disabled="true" class="btn is-off', 1) if off else b


def LinkBtn(label: str, primary: bool = False, small: bool = False) -> str:
    return _Button(label, primary, small)


CSS = '''<style>
/* page-level layout only (no surfaces) */
.stack{display:flex;flex-direction:column;gap:12px;min-width:0}.stack.tight{gap:6px}
.acts{display:flex;gap:10px 16px;flex-wrap:wrap;align-items:center}
.lede{font-size:15px;line-height:24px;max-width:72ch}.t-small{max-width:80ch}
.fd{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap}
.ans-plan{display:flex;flex-direction:column;gap:2px}
@media(min-width:900px){.head .ans:has(>.ans-plan){min-width:300px}.ans-plan{align-items:flex-end}}
.alert{color:var(--strong)}
.swt{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
.planfig{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap}
.dev .row .sub{white-space:normal}
@media(max-width:1023px){.btn.sm{height:44px}}
.st-grid{display:grid;gap:24px 40px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr))}.st-cell{display:flex;flex-direction:column;gap:6px;min-width:0}
</style>'''


# The account page's Sections open on a 12 px gap under the heading's hairline, as the built ui/Section (pt-3).
ACCOUNT_CSS = ('<style>section>.sec-h+*{margin-top:12px}.acc-foot{padding:0 20px 10px}'
               '@media(min-width:1024px){.plan-rows .row>.trail{grid-column:1/-1;justify-self:start}}'
               '@media(max-width:767px){.acc-foot{padding:0 14px 8px}}'
               # The Characters panel's inset around its EmptyFill (CharacterList.svelte px-5 pt-4 pb-5) and the Show all slot
               # under its rows (px-5 py-2, drawn even when the list already fits).
               '.es-fill-wrap{padding:16px 20px 20px}</style>')


def render(title: str, body: str, nav: str, who, chrome_state: str, note: str, extra_css: str = '') -> str:
    assert_no_surface_styles(body)
    return _page(title, body + CSS + extra_css + f'<style>{ws_prims.PRIM_CSS}</style>', nav, who, note, chrome_state)


WHO = {'free': ('Felsnap', 'hunter', 'Level 34'), 'premium': ('Thandrel', 'warrior', 'Level 60')}
def who_of(key: str):
    if key in (None, 'out', 'new', 'loading', 'error'):
        return None
    return WHO['premium'] if key in ('premium', 'claim') else WHO['free']


def chrome_of(key):
    return {'new': 'new', 'loading': 'pending', 'error': 'pending'}.get(key, '')


# ================================================================================================ /account
def empty_fill_inset(lead: str, fill: str, action: str, secondary: str) -> str:
    """ws_prims.EmptyFill (ui/EmptyState `fill`) inside a flush panel (CharacterList.svelte): the panel's 20 px inset around
    the strong lead, the muted fill, the small primary button and the quieter gold link."""
    return f'<div class="es-fill-wrap">{EmptyFill(lead, fill, action, Link(f"{secondary} &rsaquo;"))}</div>'


def characters_section(a: dict, refreshing: bool = False) -> str:
    rows = []
    for c in a['characters']:
        tags = (Tag(e(CL['current'])) if c['main'] else '') + (Tag(e(CL['main']), 'muted') if c['main'] else '')
        src = Tag(e(CL['addonSource'] if c['source'] == 'addon' else (CL['battlenetSource'] if c['source'] else CL['noBuildYet'])), 'muted')
        setmain = '' if c['main'] else Btn(e(CL['setAsMain']), small=True)
        sub = e(c['descriptor']) + (f'<br>{e(c["guild"])}' if c['guild'] else '')
        ilvl = f'<span class="strong num">{e(c["itemLevel"])}</span>' if c.get('itemLevel') else ''
        rows.append(Row(f'<span class="fd"><span style="color:{CLASS_COLOR.get(c["cls"], "#f2eee4")}">{e(c["name"])}</span>{tags}</span>', sub, lead=crest_img(c['cls'], 40),
                        trail=f'{ilvl}{src}{setmain}{r(CL['open'])}', link=False))
    refresh = f'<span class="t-small">{e(CL["refreshing"])}</span>' if refreshing else r(CL['refreshFromBattlenet'])
    if not rows:
        inner = empty_fill_inset(e(CL['emptyLead']), e(CL['emptyKorea']), LinkBtn(e(CL['getSetUp']), primary=True, small=True), e(CL['pasteAnExport']))
        return Section(e(CL['heading']), inner, action=refresh, panel=True, frame='framed', flush=True)
    foot = (f'<div class="acc-foot"><p class="t-small" style="padding-top:12px">{e(CL["introBattlenetLine"])} {Link(e(CL["introInstallAddonLink"]))} {e(CL["introAddonTail"])} '
            f'{Link(e(CL["introPasteLink"]))} {e(CL["introPasteTail"])}</p><p style="padding-top:8px">{r(ACC["reportsLink"])}</p></div>')
    return Section(e(CL['heading']), Rows(rows) + foot, action=refresh, meta=e(a['imported'] or ''), panel=True, frame='framed', flush=True)


def plan_section(a: dict, offer_state: str = '') -> str:
    p = a['plan']
    h = p['head']
    tag = f' {Tag(e(AP["founder"]["pill"]))}' if p['founder'] else ''
    when = f'<div class="ans-plan">{Figure(e(h["when"]["date"]), e(h["when"]["label"]), size="sm")}</div>' if h['when'] else ''
    top = f'<div class="planfig"><div class="fd">{Figure(e(h["name"]), size="sm")}{tag}</div>{when}</div>'
    lines = ''
    if p['ended']:
        lines += f'<p class="lede">{e(p["ended"]["text"])}{Link(e(p["ended"]["action"]))}</p>'
    else:
        if h['extra']:
            lines += f'<p class="t-small">{e(h["extra"])}</p>'
        if p['billingButton'] == 'manage' and h['when'] and h['when']['label'] == AP['head']['renews'] and a['source'] != 'own' or (p['billingButton'] == 'manage' and h['when'] and h['when']['label'] == 'Renews'):
            lines += f'<p class="t-small">{e(AP["head"]["cancelAnytime"])}</p>'
    pastdue = a['key'] == 'pastdue'
    if pastdue:
        lines += f'<p class="fd" role="alert">{Tag(e(BB["pastDueTag"]), "wipe")}<span class="alert">{e(BB["pastDueBanner"])}</span></p>'
    elif p['line2']:
        lines += f'<p class="t-small">{e(p["line2"])}</p>'
    offer = ''
    o = a['offer']
    if o:
        if offer_state:
            offer = f'<p class="t-small" role="status">{e(o[offer_state])}</p>'
        else:
            offer = Rows([Row(e(o['title']), f'{e(o["from"])}<br><span class="tx" style="color:var(--text)">{e(o["consequence"])}</span>', link=False, selected=True,
                              foot=f'{Btn(e(AP["offer"]["accept"]), primary=True)}{Btn(e(AP["offer"]["decline"]))}')])
    ent = a['entitlements'] or {}
    pr = PB['rows']
    def benefit(label, on, off, live, linked=True):
        v = on if live else off
        return Row(e(label), trail=(r(v) if live and linked else f'<span class="t-small">{e(v)}</span>'), link=False, slim=True)
    rows = [benefit(pr['serverSims']['label'], a['serverSimsOn'], pr['serverSims']['off'], ent.get('server_sims')),
            benefit(pr['history']['label'], pr['history']['onWithMain'], pr['history']['off'], ent.get('history'))]
    if a['premiumRow']:
        rows.append(benefit(pr['notifications']['label'], a['premiumRow']['value'], a['premiumRow']['value'], a['premiumRow']['linked']))
    rows.append(benefit(pr['supporter']['label'], pr['supporter']['on'], pr['supporter']['off'], ent.get('supporter_mark')))
    acts = []
    if p['billingButton'] == 'manage':
        acts.append(Btn(e(SRC['buttons']['manage']), primary=pastdue))
    elif p['billingButton'] == 'history':
        acts.append(Btn(e(SRC['buttons']['history'])))
    if a['source'] == 'none' and not p['ended']:
        acts.append(LinkBtn(e(BB['seePlans']), primary=True))
    body = f'<div class="stack" id="plan">{top}{lines}{offer}<div class="plan-rows">{RowsSlim(rows)}</div><div class="acts">{"".join(acts)}</div></div>'
    return Section(e(ACC['planLabel']), body, panel=True)


def guilds_section(a: dict, asking: bool = False) -> str:
    if not a['guilds']:
        return ''
    blocks = []
    for i, g in enumerate(a['guilds']):
        tags = (Tag(e(g['tag']), 'gold' if g['planLine'] else 'muted') if g['tag'] else '') + (Tag(e(g['mark']), 'muted') if g['mark'] else '') \
            + (Tag(e(AP['guildRow']['claimPending'])) if g['claimLine'] else '')
        rows = [Row(f'<span class="fd">{e(g["name"])}{tags}</span>', e(g['rank'] or ''), lead=Emblem('alliance', 32), trail=r(CL['open']), link=False)]
        rows.append(Row(e(CON['shareLabel']), trail=sel(e({'roster': CON['roster'], 'gear': CON['gear'], 'gear_bags': CON['gearBags']}[g['consent']])), link=False, slim=True))
        if g['planLine']:
            rows.append(Row(e(F['guild_settings']), trail=r(g['planLine']), link=False, slim=True))
        if g['claimLine']:
            rows.append(Row(e(g['claimLine']), trail=Btn(e(GC['copyField']['copy']), small=True), link=False))
        if g['next']:
            rows.append(Row(e(g['next']['text']), trail=r(g['next']['action']), link=False, slim=True))
        if asking and i == 0:
            conf = f'<p class="lede">{e(g["leaveLine"])}</p>' + (f'<p class="lede">{e(g["leaveOfficer"])}</p>' if g['leaveOfficer'] else '')
            leave = f'<div class="stack">{conf}<div class="acts">{Btn(e(CON["leaveConfirmButton"]), tone="danger")}{Btn(e(CON["leaveCancel"]))}</div></div>'
        else:
            leave = f'<div class="acts">{Btn(e(CON["leave"]), small=True, tone="danger")}</div>'
        blocks.append(RowsSlim(rows, True) + leave)
    return Section(e(ACC['guildLabel']), f'<div class="stack">{"".join(blocks)}</div>', panel=True)


def devices_section(dev: str, revoking: bool = False, pairing: bool = False) -> str:
    d = F['devices'][dev]
    rows = []
    for i, (name, line) in enumerate(zip(d['names'], d['lines'])):
        sub = line.split(' · ', 1)[1]
        if revoking and i == 0:
            rows.append(Row(e(d['revoke'][0]), trail=f'{Btn(e(DC["revoke"]), small=True, tone="danger")}{Btn(e(DC["cancel"]), small=True)}', link=False))
        else:
            rows.append(Row(e(name), e(sub), trail=Btn(e(DC['revoke']), small=True), link=False))
    entry = f'<button type="button" class="link">{e(d["entry"])} &rsaquo;</button>'
    if pairing:
        tail = f'<p class="t-small">{e(DC["codeFallbackLine"])}</p><code class="c big">4821-9930</code>'
    elif not rows:
        tail = f'<p class="t-small">{e(ACC["noDevices"])}</p><div class="acts">{LinkBtn(e(ACC["downloadCompanion"]))}{entry}</div>'
    else:
        tail = f'<div class="acts">{entry}</div>'
    return Section(e(ACC['devicesLabel']), f'<div class="stack dev">{Rows(rows, True) if rows else ""}{tail}</div>', panel=True)


def discord_section(a: dict, unlinking: bool = False) -> str:
    link = a['discord']['link']
    if link and unlinking:
        top = Row(e(DL['unlinkQuestion']), trail=f'{Btn(e(DL["unlink"]), small=True, tone="danger")}{Btn(e(DL["cancel"]), small=True)}', link=False)
    elif link:
        top = Row(f'{e(DL["linkedLead"])} <b class="strong">{e(link["display_name"])}</b>', trail=Btn(e(DL['unlink']), small=True), link=False)
    else:
        top = Row(e(DL['lead']), trail=LinkBtn(e(DL['link']), small=True), link=False)
    # Ruling A4 / MUST 3: an account that already has Premium is told the role turns on as soon as it links.
    lead = DR['leadOwned'] if a['source'] != 'none' else DR['lead']
    role = Row(e(DR['label']), e(lead), trail=LinkBtn(e(DR['link']), small=True), link=False)
    st = a['discord']['state']
    if st == 'saved':
        nt = (f'<div class="stack tight"><span class="t-label">{e(NC["headLabel"])}</span><p class="lede acts"><span>{e(NC["destinationChannel"])}</span>{r(NC["openInDiscord"])}</p>'
              f'{Switch(e(NC["eventSimFinished"]))}{Switch(e(NC["eventUploadParsed"]))}'
              f'{Switch(e(NC["eventUploadPrivate"]) + f"<span class=t-small style=display:block>{e(NC["eventsNote"])}</span>", on=False)}'
              f'<div class="acts">{Btn(e(NC["test"]), small=True)}{Btn(e(NC["remove"]), small=True, tone="danger")}</div>'
              f'<p class="acts">{r(NC["reconnect"])}<span class="t-small">{e(NC["reconnectAside"])}</span></p></div>')
    else:
        nt = f'<div class="stack tight"><span class="t-label">{e(NC["headLabel"])}</span><p class="t-small">{e(NC["freeSentence"])}</p><p>{r(NC["seePlans"])}</p></div>'
    return Section(e(NC['label']), f'<div class="stack" id="discord">{Rows([top, role], True)}{nt}</div>', panel=True)


def you_section(a: dict) -> str:
    """The rail's first panel (directions mock b4-account): who is signed in and how, Sign out, then the pseudonym."""
    who = Facts([(e(ACC['battletagLabel']), e(a['battletag'])), (e(ACC['signInLabel']), f'<span class="muted">{e(ACC["signInBattlenet"])}</span>')])
    sw = Switch(e(ACC['pseudonymLabel']), on=False)
    return Section(e(ACC['youLabel']), f'<div class="stack">{who}<div class="acts">{Btn(e(ACC["signOut"]), small=True)}</div>{sw}'
                   f'<p class="t-small">{e(ACC["pseudonymNote"])}</p></div>', panel=True)


def delete_section() -> str:
    """The rail's last Section (gap G6 closed 2026-11-07): one line and the danger Button that opens the confirm dialog."""
    ds = ACC['deleteSection']
    return Section(e(ds['title']), f'<div class="stack"><p class="t-small">{e(ds["line"])}</p><div class="acts">{Btn(e(ds["button"]), small=True, tone="danger")}</div></div>', panel=True)


def dialog_line(line: dict) -> str:
    """One dialog line, its linked words (the refund policy) as a link, as delete-confirm.ts lineParts splits it."""
    link = line.get('link')
    if not link or link['label'] not in line['text']:
        return f'<li>{e(line["text"])}</li>'
    before, after = line['text'].split(link['label'], 1)
    return f'<li>{e(before)}<a class="link" href="#">{e(link["label"])}</a>{e(after)}</li>'


def delete_dialog(a: dict) -> str:
    """The confirm dialog over the page: what is deleted, what is kept, the typed confirm (empty: the button is off)."""
    dd = ACC['deleteDialog']
    word = a['deleteWord']
    label = e(a['deleteConfirm']).replace(e(word), f'<b class="strong">{e(word)}</b>', 1)
    body = (f'<h3 class="wipe">{e(dd["deletedLabel"])}</h3><ul>{"".join(dialog_line(x) for x in dd["deleted"])}</ul>'
            f'<h3>{e(dd["keptLabel"])}</h3><ul>{"".join(dialog_line(x) for x in dd["kept"])}</ul>'
            f'<div class="dlg-f"><label for="account-delete-confirm">{label}</label>'
            f'<input id="account-delete-confirm" type="text" autocomplete="off" spellcheck="false" autocapitalize="off"></div>')
    actions = Btn(e(dd['confirm']), tone='danger', off=True) + Btn(e(dd['cancel']))
    return ws_prims.Dialog(e(dd['title']), e(dd['intro']), body, actions, 'account-delete-title')


ACCOUNT_STATES = {
    'free': dict(dev='none'), 'several': dict(dev='several'), 'premium': dict(dev='one'), 'seat': dict(dev='one'),
    'offer': dict(dev='one'), 'ended': dict(dev='one'), 'pastdue': dict(dev='one'), 'claim': dict(dev='one'), 'new': dict(dev='none'),
    'confirm': dict(dev='one', acct='premium', confirm=True), 'grant': dict(dev='one'),
    'delete': dict(dev='none', acct='free', dialog=True),
}


def account_page(state: str) -> str:
    if state == 'out':
        head = PageHeader(e(ACC['title']))
        inner = f'<div class="stack" style="padding:16px 20px 20px"><p class="lede">{e(F["signin"]["reason"])}</p><div class="acts">{LinkBtn(e(F['my_reports']['signInAction']), primary=True)}</div></div>'
        body = head + PageForm(Plate(inner, 'Sign in'))
        return render(f'{ACC["title"]} · Forever Sixty', body, '', None, '', '/account mock, signed out. Copy: signin-copy.ts.', extra_css=ACCOUNT_CSS)
    if state in ('loading', 'error'):
        head = PageHeader(e(ACC['title']))
        if state == 'loading':
            sk = lambda n: ''.join(Skeleton(560, 14) + '<br>' for _ in range(n))
            plate = Section(e(CL['heading']), f'<div class="stack" role="status" aria-busy="true">{"".join(Skeleton(480, 56) for _ in range(2))}</div>', panel=True, frame='framed')
            sk = f'<div class="stack">{Skeleton(300, 20)}{Skeleton(240, 20)}{Skeleton(160, 44)}</div>'
            plate += ''.join(Section(t, sk, panel=True) for t in (ACC['devicesLabel'], NC['label']))
            rail = ''.join(Section(t, sk, panel=True) for t in (ACC['youLabel'], ACC['planLabel'], ACC['deleteSection']['title']))
            body = head + Page('split', plate, rail, panels=True)
        else:
            inner = f'<div class="stack"><p class="alert" role="alert">{e(F["account_failed"])}</p><div class="acts">{Btn(e(CK['retry']), primary=True)}</div></div>'
            body = head + Page('split', Section(e(CL['heading']), inner, panel=True, frame='framed'), '', panels=True)
        return render(f'{ACC["title"]} · Forever Sixty', body, '', None, 'pending', f'/account mock, {state}.', extra_css=ACCOUNT_CSS)
    st = ACCOUNT_STATES[state]
    a = A[st.get('acct', state)]
    confirm = st.get('confirm', False)
    head = PageHeader(e(ACC['title']))
    # Main: the characters (the framed panel), the guilds, then the connections; rail: who you are, the plan, Delete
    # account last (directions mock b4-account).
    main = characters_section(a) + guilds_section(a, asking=confirm) + devices_section(st['dev'], revoking=confirm) + discord_section(a, unlinking=confirm)
    rail = you_section(a) + plan_section(a) + delete_section()
    body = head + Page('split', main, rail, panels=True) + (delete_dialog(a) if st.get('dialog') else '')
    key = st.get('acct', state)
    note = f'/account mock, {state}. Data: premium-facts.json (account models on the {key} account, DERIVED from home fixtures; devices {st["dev"]}).'
    return render(f'{ACC["title"]} · Forever Sixty', body, '', who_of(key) if key != 'new' else None, chrome_of(key), note, extra_css=ACCOUNT_CSS)


def account_states() -> str:
    cells = []
    for k, lab in [('free', 'Free'), ('monthly', 'Own Premium, monthly, founder price'), ('premium', 'Own Premium, yearly, founder price'), ('ending', 'Own Premium, cancelled: ends'),
                   ('grant', 'A grant from Forever Sixty'), ('seat', 'A seat from a guild'), ('ended', 'A seat ended (30 days)'), ('pastdue', 'The last payment failed')]:
        cells.append(f'<div class="st-cell"><span class="t-label">{lab}</span>{plan_section(A[k])}</div>')
    for o in ('accepted', 'declined'):
        cells.append(f'<div class="st-cell"><span class="t-label">Seat offer {o}</span>{plan_section(A["offer"], o)}</div>')
    cells.append(f'<div class="st-cell"><span class="t-label">Devices: pairing code shown</span>{devices_section("one", pairing=True)}</div>')
    cells.append(f'<div class="st-cell"><span class="t-label">Characters: refreshing from Battle.net</span>{characters_section(A["free"], refreshing=True)}</div>')
    cells.append(f'<div class="st-cell"><span class="t-label">Sign out asks first</span><p class="lede">{e(ACC["signOutAsk"])}</p><div class="acts">{Btn(e(ACC["signOut"]), tone="danger")}{Btn(e(DC["cancel"]))}</div></div>')
    body = '<div class="pc" style="padding-top:24px"><h1 class="t-title">Account: element states</h1></div>' + Page('ledger', f'<div class="st-grid">{"".join(cells)}</div>')
    return render('Account states', body, '', WHO['free'], '', 'Account states sheet; data as the account mocks.', extra_css=ACCOUNT_CSS)


PAGES = {('web-account' if s == 'free' else f'web-account-{s}'): (lambda s=s: account_page(s)) for s in ['free', 'out', 'loading', 'error', *[k for k in ACCOUNT_STATES if k != 'free']]}
PAGES['web-account-states'] = account_states


if __name__ == '__main__':
    if sys.argv[1:2] == ['--list']:
        print(' '.join(PAGES))
    else:
        only = sys.argv[1:]
        bad = [n for n in only if n not in PAGES]
        if bad:
            sys.exit(f'ws_premium.py: no such mock: {" ".join(bad)} (see --list)')
        for name, fn in PAGES.items():
            if not only or name in only:
                print(write(f'{name}.html', fn()))
