"""Web-layout mocks: /account, composed ONLY from ws_prims.

The page is web/src/components/account/AccountPage.svelte: the head (the title alone), then a split page of panels. Main: the
framed Characters panel, the Guild, Devices and Discord; rail: You (BattleTag, sign-in, Sign out, the pseudonym), Delete
account. Data and copy are read at render time, never retyped:
  - design/mocks/data/account-facts.json (node design/mocks/account_facts.mjs): the account, Discord and guild copy modules,
    and the account page's models evaluated on one account per state at 2026-11-08T10:00Z, UTC.

  node design/mocks/account_facts.mjs && python3 design/mocks/ws_account.py
  for p in $(python3 design/mocks/ws_account.py --list); do node design/mocks/ws_shoot.mjs $p 390,1440,1920,2000; done
FS_ACCOUNT_FACTS and FS_MOCK_OUT point the generator elsewhere (a parity spec's test-time render).
"""
import json
import os
import sys
from html import escape
from pathlib import Path

from mocklib import CLASS_COLOR
import ws_prims
from ws_prims import (Button as _Button, Emblem, EmptyFill, Facts, Link, Page, PageForm, PageHeader, Plate, Row, Rows, RowsSlim, Section, Skeleton, Switch, Tag,
                      assert_no_surface_styles, crest_img, sel, write)
from ws_lib import page as _page

HERE = Path(__file__).resolve().parent
F = json.loads(Path(os.environ.get('FS_ACCOUNT_FACTS') or HERE / 'data' / 'account-facts.json').read_text())
ACC, CL, DC, DL, NC, CON, CLAIM = F['account'], F['characters_copy'], F['devices_copy'], F['discord_link'], F['notifications'], F['consent'], F['claim']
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
.alert{color:var(--strong)}
.dev .row .sub{white-space:normal}
/* DiscordConnect: the explanation in 13 px under the button, the status line's reserved row, the 44 px paste link */
.connect{display:flex;flex-direction:column;align-items:flex-start}#discord .connect>.t-small{margin-top:8px;font-size:13px;line-height:1.5;max-width:none}
.connect>.status-row{margin-top:8px;min-height:21px}.connect>.link{display:inline-flex;align-items:center;min-height:44px;font-size:14px}
/* DiscordEventRows: slim Rows (15 px labels, 6 px block padding), the private-logs row nested 24 px with its note; the
   destination's two lines 8 px apart; the reconnect link with its aside right under it */
#discord .swt{font-size:15px;padding-block:6px}#discord .swt.nest{padding-left:24px}#discord .swt .t-small{font-size:13px;line-height:18px}
#discord p.acts{row-gap:0}#discord p.lede.acts{row-gap:8px}#discord div.acts{row-gap:12px}
/* the dense Select on a phone is a 44 px target (ui/Select) */
@media(max-width:1023px){.row .sel{height:44px}}
@media(max-width:1023px){.btn.sm{height:44px}}
.st-grid{display:grid;gap:24px 40px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr))}.st-cell{display:flex;flex-direction:column;gap:6px;min-width:0}
</style>'''


# The account page's Sections open on a 12 px gap under the heading's hairline, as the built ui/Section (pt-3).
ACCOUNT_CSS = ('<style>section>.sec-h+*{margin-top:12px}.acc-foot{padding:0 20px 10px}'
               '@media(max-width:767px){.acc-foot{padding:0 14px 8px}}'
               # The Characters panel's inset around its EmptyFill (CharacterList.svelte px-5 pt-4 pb-5) and the Show all slot
               # under its rows (px-5 py-2, drawn even when the list already fits).
               '.es-fill-wrap{padding:16px 20px 20px}</style>')


def render(title: str, body: str, nav: str, who, chrome_state: str, note: str, extra_css: str = '') -> str:
    assert_no_surface_styles(body)
    return _page(title, body + CSS + extra_css + f'<style>{ws_prims.PRIM_CSS}</style>', nav, who, note, chrome_state)


WHO = {'felsnap': ('Felsnap', 'hunter', 'Level 34'), 'thandrel': ('Thandrel', 'warrior', 'Level 60')}


def who_of(key: str):
    if key in (None, 'out', 'new', 'loading', 'error'):
        return None
    return WHO['thandrel'] if key in ('linked', 'claim') else WHO['felsnap']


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
                        trail=f'{ilvl}{src}{setmain}{r(CL["open"])}', link=False))
    refresh = f'<span class="t-small">{e(CL["refreshing"])}</span>' if refreshing else r(CL['refreshFromBattlenet'])
    if not rows:
        inner = empty_fill_inset(e(CL['emptyLead']), e(CL['emptyKorea']), LinkBtn(e(CL['getSetUp']), primary=True, small=True), e(CL['pasteAnExport']))
        return Section(e(CL['heading']), inner, action=refresh, panel=True, frame='framed', flush=True)
    foot = (f'<div class="acc-foot"><p class="t-small" style="padding-top:12px">{e(CL["introBattlenetLine"])} {Link(e(CL["introInstallAddonLink"]))} {e(CL["introAddonTail"])} '
            f'{Link(e(CL["introPasteLink"]))} {e(CL["introPasteTail"])}</p><p style="padding-top:8px">{r(ACC["reportsLink"])}</p></div>')
    return Section(e(CL['heading']), Rows(rows) + foot, action=refresh, meta=e(a['imported'] or ''), panel=True, frame='framed', flush=True)


def guilds_section(a: dict, asking: bool = False) -> str:
    """AccountGuildBlock per guild: the guild row (Not verified, Claim pending), what the account shares, the claim's hand-off
    link, then Leave guild (asking first in place)."""
    if not a['guilds']:
        return ''
    blocks = []
    for i, g in enumerate(a['guilds']):
        tags = ('' if g['verified'] else Tag('Not verified', 'muted')) + (Tag('Claim pending') if g['claimLine'] else '')
        rows = [Row(f'<span class="fd">{e(g["name"])}{tags}</span>', e(g['rank'] or ''), lead=Emblem(g['faction'] or 'alliance', 32), trail=r(CL['open']), link=False)]
        rows.append(Row(e(CON['shareLabel']), trail=sel(e({'roster': CON['roster'], 'gear': CON['gear'], 'gear_bags': CON['gearBags']}[g['consent']])), link=False, slim=True))
        if g['claimLine']:
            rows.append(Row(e(g['claimLine']), trail=Btn(e(CLAIM['copy']), small=True), link=False))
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
    download = '' if d['companions'] else LinkBtn(e(ACC['downloadCompanion']))
    if pairing:
        tail = f'<p class="t-small">{e(DC["codeFallbackLine"])}</p><code class="c big">4821-9930</code>'
    else:
        none = f'<p class="t-small">{e(ACC["noDevices"])}</p>' if not rows else ''
        tail = f'{none}<div class="acts">{download}{entry}</div>'
    return Section(e(ACC['devicesLabel']), f'<div class="stack dev">{Rows(rows, True) if rows else ""}{tail}</div>', panel=True)


def discord_section(a: dict, unlinking: bool = False) -> str:
    """AccountDiscord: the account's Discord link (AccountDiscordLink), then the notifications block (AccountDiscordBlock):
    the connect view while nothing is saved, the saved channel with its events once one is."""
    link = a['discord']['link']
    if link and unlinking:
        top = Row(e(DL['unlinkQuestion']), trail=f'{Btn(e(DL["unlink"]), small=True, tone="danger")}{Btn(e(DL["cancel"]), small=True)}', link=False)
    elif link:
        top = Row(f'{e(DL["linkedLead"])} <b class="strong">{e(link["display_name"])}</b>', trail=Btn(e(DL['unlink']), small=True), link=False)
    else:
        top = Row(e(DL['lead']), trail=LinkBtn(e(DL['link']), small=True), link=False)
    tag = a['discord']['tag']
    head = f'<span class="fd"><span class="t-label">{e(NC["headLabel"])}</span>{Tag(e(tag["text"]), tag["tone"]) if tag else ""}</span>'
    if a['discord']['state'] == 'saved':
        nt = (f'<div class="stack tight">{head}<p class="lede acts"><span>{e(NC["destinationChannel"])}</span>{r(NC["openInDiscord"])}</p>'
              f'{Switch(e(NC["eventSimFinished"]))}{Switch(e(NC["eventUploadParsed"]))}'
              f'{Switch(e(NC["eventUploadPrivate"]) + f"<span class=t-small style=display:block>{e(NC["eventsNote"])}</span>", on=False).replace('class="swt', 'class="swt nest', 1)}'
              f'<div class="acts">{Btn(e(NC["test"]), small=True)}{Btn(e(NC["remove"]), small=True, tone="danger")}</div>'
              f'<p class="acts">{r(NC["reconnect"])}<span class="t-small">{e(NC["reconnectAside"])}</span></p></div>')
    else:
        # DiscordConnect: the intro, the connect link as the gold button, its explanation, the status line's reserved row,
        # then "Paste a webhook URL instead".
        nt = (f'<div class="stack tight">{head}<div class="stack" style="gap:16px"><p class="lede">{e(NC["intro"])}</p>'
              f'<div class="connect">{LinkBtn(e(NC["connect"]), primary=True)}<p class="t-small">{e(NC["connectExplanation"])}</p>'
              f'<div class="status-row"></div><button type="button" class="link">{e(NC["pasteInstead"])} &rsaquo;</button></div></div></div>')
    return Section(e(NC['label']), f'<div class="stack" id="discord">{Rows([top], True)}{nt}</div>', panel=True)


def you_section(a: dict) -> str:
    """The rail's first panel (directions mock b4-account): who is signed in and how, Sign out, then the pseudonym."""
    who = Facts([(e(ACC['battletagLabel']), e(a['battletag'])), (e(ACC['signInLabel']), f'<span class="muted">{e(ACC["signInBattlenet"])}</span>')])
    sw = Switch(e(ACC['pseudonymLabel']), on=False)
    return Section(e(ACC['youLabel']), f'<div class="stack">{who}<div class="acts">{Btn(e(ACC["signOut"]), small=True)}</div>{sw}'
                   f'<p class="t-small">{e(ACC["pseudonymNote"])}</p></div>', panel=True)


def delete_section() -> str:
    """The rail's last Section: one line and the danger Button that opens the confirm dialog."""
    ds = ACC['deleteSection']
    return Section(e(ds['title']), f'<div class="stack"><p class="t-small">{e(ds["line"])}</p><div class="acts">{Btn(e(ds["button"]), small=True, tone="danger")}</div></div>', panel=True)


def dialog_line(line: dict) -> str:
    """One dialog line, its linked words (if any) as a link, as delete-confirm.ts lineParts splits it."""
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
    'free': dict(dev='none'), 'several': dict(dev='several'), 'linked': dict(dev='one'), 'claim': dict(dev='one'), 'new': dict(dev='none'),
    'confirm': dict(dev='one', acct='linked', confirm=True),
    'delete': dict(dev='none', acct='free', dialog=True),
}


def _signed_out() -> str:
    head = PageHeader(e(ACC['title']))
    inner = f'<div class="stack" style="padding:16px 20px 20px"><p class="lede">{e(F["signin"]["reason"])}</p><div class="acts">{LinkBtn(e(F["my_reports"]["signInAction"]), primary=True)}</div></div>'
    body = head + PageForm(Plate(inner, 'Sign in'))
    return render(f'{ACC["title"]} · Forever Sixty', body, '', None, '', '/account mock, signed out. Copy: signin-copy.ts.', extra_css=ACCOUNT_CSS)


def _pending(state: str) -> str:
    """AccountLoading (the ready page's shape: Characters, Devices, Discord; You, Delete account) or the failed read."""
    head = PageHeader(e(ACC['title']))
    if state == 'loading':
        plate = Section(e(CL['heading']), f'<div class="stack" role="status" aria-busy="true">{"".join(Skeleton(480, 56) for _ in range(2))}</div>', panel=True, frame='framed')
        sk = f'<div class="stack">{Skeleton(300, 20)}{Skeleton(240, 20)}{Skeleton(160, 44)}</div>'
        plate += ''.join(Section(t, sk, panel=True) for t in (ACC['devicesLabel'], NC['label']))
        rail = ''.join(Section(t, sk, panel=True) for t in (ACC['youLabel'], ACC['deleteSection']['title']))
        body = head + Page('split', plate, rail, panels=True)
    else:
        inner = f'<div class="stack"><p class="alert" role="alert">{e(ACC["loadFailed"])}</p><div class="acts">{Btn(e(F["retry"]), primary=True)}</div></div>'
        body = head + Page('split', Section(e(CL['heading']), inner, panel=True, frame='framed'), '', panels=True)
    return render(f'{ACC["title"]} · Forever Sixty', body, '', None, 'pending', f'/account mock, {state}.', extra_css=ACCOUNT_CSS)


def account_page(state: str) -> str:
    if state == 'out':
        return _signed_out()
    if state in ('loading', 'error'):
        return _pending(state)
    st = ACCOUNT_STATES[state]
    key = st.get('acct', state)
    a = A[key]
    confirm = st.get('confirm', False)
    head = PageHeader(e(ACC['title']))
    # Main: the characters (the framed panel), the guilds, then the connections; rail: who you are, Delete account last.
    main = characters_section(a) + guilds_section(a, asking=confirm) + devices_section(st['dev'], revoking=confirm) + discord_section(a, unlinking=confirm)
    rail = you_section(a) + delete_section()
    body = head + Page('split', main, rail, panels=True) + (delete_dialog(a) if st.get('dialog') else '')
    note = f'/account mock, {state}. Data: account-facts.json (account models on the {key} account, DERIVED from home fixtures; devices {st["dev"]}).'
    return render(f'{ACC["title"]} · Forever Sixty', body, '', who_of(key) if key != 'new' else None, chrome_of(key), note, extra_css=ACCOUNT_CSS)


def account_states() -> str:
    cells = [f'<div class="st-cell"><span class="t-label">Devices: pairing code shown</span>{devices_section("one", pairing=True)}</div>',
             f'<div class="st-cell"><span class="t-label">Characters: refreshing from Battle.net</span>{characters_section(A["free"], refreshing=True)}</div>',
             f'<div class="st-cell"><span class="t-label">Sign out asks first</span><p class="lede">{e(ACC["signOutAsk"])}</p><div class="acts">{Btn(e(ACC["signOut"]), tone="danger")}{Btn(e(DC["cancel"]))}</div></div>']
    body = '<div class="pc" style="padding-top:24px"><h1 class="t-title">Account: element states</h1></div>' + Page('ledger', f'<div class="st-grid">{"".join(cells)}</div>')
    return render('Account states', body, '', WHO['felsnap'], '', 'Account states sheet; data as the account mocks.', extra_css=ACCOUNT_CSS)


PAGES = {('web-account' if s == 'free' else f'web-account-{s}'): (lambda s=s: account_page(s)) for s in ['free', 'out', 'loading', 'error', *[k for k in ACCOUNT_STATES if k != 'free']]}
PAGES['web-account-states'] = account_states


if __name__ == '__main__':
    if sys.argv[1:2] == ['--list']:
        print(' '.join(PAGES))
    else:
        only = sys.argv[1:]
        bad = [n for n in only if n not in PAGES]
        if bad:
            sys.exit(f'ws_account.py: no such mock: {" ".join(bad)} (see --list)')
        for name, fn in PAGES.items():
            if not only or name in only:
                print(write(f'{name}.html', fn()))
