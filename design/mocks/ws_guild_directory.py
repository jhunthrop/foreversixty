"""Guild mocks, the guild landing (/guild), join and claim (GUILD-ALL lane, 2026-11-07). Composed only from ws_prims primitives; the data
is guild_directory_fixtures.py's, which guild_fixtures.py writes for the build. Registered in ws_guild2.all_pages().

- Landing, the recruiting directory (GuildLanding over guild/directory/Directory, plan 2026-12-06-recruiting-guilds): PageHeader
  "Recruiting guilds" with its meta line; the count line; the results (here empty: the API answers no recruiting guild) beside the
  Filters Plate (the seven raid days as even Chips, then eight Selects); under them three columns: Open a guild (a FormRow: name
  Field, region and ruleset Selects side by side, one Button), Your guilds (signed in with guilds: open link Rows, the guild's mark,
  its roster, the rank Tag) or, signed out, Run a guild? (the line and the sign-in Button), and Top guilds (ranked link Rows: where,
  the first kill, the bosses down). Signed in, the class filter starts on the character's class, so the empty line is the filtered
  one with Clear filters.
- Join: the guild's PageHeader (faction crest, the faction-colour name, the realm line), then the form measure with one Section, Your
  invite: who invited you, the character you join as (an open Row), what joining does, Join and Not now.
- Claim (the holder's read): the back link, PageHeader "Olympus XXVII · your claim", Page split. Main: Claim (the state sentence and
  Release claim) and Next (the four Buttons, the plan-gate line). Rail: How claiming works.
"""
from datetime import datetime
from zoneinfo import ZoneInfo

import guild_data as gd
import guild_directory_fixtures as D
from guild_data import ALLIANCE, C, GUILD
from ws_prims import (Button, Emblem, EmptyState, Page, PageForm, PageHeader, Plate, Row, Rows, Section, Tag, build_page, crest_img, emblem)

_OFFICER_LINE = 'Sign in and import your character, then open the guild page and choose Claim this guild.'
_PROSE = 'style="font-size:14px;line-height:22px"'
# guildClaimCopy.rules (web/src/lib/guild/copy.ts)
_CLAIM_RULES = ['Claiming needs a Battle.net-linked account.', 'You may attempt one claim every 30 days.',
                'You may hold only one claimed guild at a time.', 'A claim can be contested.']

# The built page's roles the ws_prims helpers do not draw: a <form> of labelled inputs and selects, an action <button>, a list.
_CSS = ('<style>.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}'
        'form.formrow input.field,form.formrow select.field{font:inherit;color:var(--strong)}form.formrow select.field{width:120px}'
        '.dir-list{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:22px;list-style:disc}'
        '.dir-col{display:flex;flex-direction:column;align-items:flex-start;gap:16px}.dir-btns{display:flex;flex-wrap:wrap;gap:12px}'
        '.dir-place{display:flex;gap:12px}@media(max-width:767px){.dir-place>*{flex:1}.dir-place select.field{width:100%}}'
        '.dir-trail{display:flex;align-items:center;gap:12px}.dir-trail .meter{width:96px}.dir-trail b{text-align:right;font-weight:600;font-size:14px;white-space:nowrap}'
        '.backlink{display:inline-flex;align-items:center;min-height:44px;font-size:13px;color:var(--muted);text-decoration:underline}'
        'button.backlink{background:none;border:0;padding:0;font-family:inherit;cursor:pointer}'
        # Directory.svelte: the results beside the 340 px filters from 1024; the three sections under them from 1280.
        '.dir-body{display:grid;grid-template-columns:minmax(0,1fr) 340px;column-gap:28px;gap:22px 28px;align-items:start}'
        '.dir-below{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;align-items:start}'
        '.dir-count{display:flex;align-items:baseline;gap:10px;min-height:28px}.dir-count .n{font:400 22px/28px var(--font-title);color:var(--cream)}'
        '.dir-count .w{font-size:15px;color:var(--muted)}'
        '.dir-filters{display:flex;flex-direction:column;gap:14px}.dir-filters .f{display:flex;flex-direction:column;gap:6px}.dir-filters .t-label{line-height:20px}'
        '.dir-filters select.field{width:100%;height:44px;font:inherit;color:var(--strong)}'
        '.dir-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}'
        '.dir-days button{min-height:36px;border:1px solid var(--line-warm);border-radius:4px;background:transparent;color:var(--text);font:inherit;font-size:13px;padding:0}'
        '.dir-empty{display:flex;flex-direction:column;gap:4px;padding:4px 0}.dir-empty p{margin:0}'
        '.dir-empty .more{margin-top:16px;padding-top:16px;border-top:1px solid var(--line-soft)}</style>')


def _act(label: str, primary: bool = False, tone: str = '', submit: bool = False) -> str:
    """The system Button as the build renders an action (a <button>; ws_prims draws an <a>)."""
    html = Button(label, primary, tone=tone)
    kind = 'submit' if submit else 'button'
    return html.replace('<a ', f'<button type="{kind}" ', 1).replace(' href="#"', '', 1).replace('</a>', '</button>')


def _body(html: str) -> str:
    """A Section body as the built Section spaces it: 12 px under the head row."""
    return f'<div style="padding-top:12px">{html}</div>'


def _view(html: str) -> str:
    """GuildShell keeps every guild view one screen tall (GUILD_VIEW_MIN); the guild route's main pads 40 px under it."""
    return f'<div style="min-height:calc(100vh - 81px);margin-bottom:40px">{html}</div>'


def _select(label: str, value: str, ident: str) -> str:
    return (f'<label class="f" for="{ident}"><span class="t-label">{label}</span>'
            f'<select class="field sel" id="{ident}"><option selected>{value}</option></select></label>')


def lookup(ruleset: str) -> str:
    name = '<label class="f grow"><span class="t-label">Guild name</span><input class="field grow" placeholder="Guild name"></label>'
    place = f'<div class="dir-place">{_select("Region", "US", "r")}{_select("Ruleset", ruleset, "s")}</div>'
    form = (f'<form class="formrow" aria-label="Open a guild">{name}{place}'
            f'<span>{_act("Open guild", submit=True)}</span></form>')
    return Section('Open a guild', form, panel=True)


def _day(iso: str) -> str:
    """'Wed 9 Dec' in the guild's zone (raid-time dateLabel)."""
    d = datetime.fromisoformat(iso.replace('Z', '+00:00')).astimezone(ZoneInfo(gd.ZONE))
    return f'{d:%a} {d.day} {d:%b}'


def top_guilds() -> str:
    """Ranked rows: where each guild lives and its first kill, the bosses down at the right (no bar: the counts carry it)."""
    rows = [Row(n, f'{r.upper()} {D.RULESET_WORD[rs]} &middot; first kill {_day(D.FOUGHT_AT[n])}', rank=str(i + 1),
                trail=f'<span class="dir-trail"><b>{v} {"boss" if v == 1 else "bosses"} down</b></span>')
            for i, (n, r, rs, v) in enumerate(D.TOP)]
    return Section('Top guilds', f'<div role="group" aria-label="Top guilds">{Rows(rows)}</div>', panel=True)


# DirectoryFilters: the eight Selects after the raid days, each starting on Any.
_FILTERS = ('Region', 'Ruleset', 'Faction', 'Needs my role', 'Needs my class', 'Play style', 'Loot rules', 'Language')
_DAYS = ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')


def filters(cls: str | None) -> str:
    """The Filters Plate: I can raid on (Clear filters beside it while a filter is set), the day Chips, the Selects."""
    clear = '<button type="button" class="link" style="font-size:13px">Clear filters</button>' if cls else ''
    days = ''.join(f'<button type="button" aria-pressed="false">{d}</button>' for d in _DAYS)
    selects = ''.join(f'<label class="f"><span class="t-label">{label}</span><select class="field sel">'
                      f'<option selected>{cls.title() if cls and label == "Needs my class" else "Any"}</option></select></label>'
                      for label in _FILTERS)
    head = f'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><span class="t-label">I can raid on</span>{clear}</div>'
    return Plate(f'<div class="dir-filters"><div class="f">{head}<div class="dir-days" role="group" aria-label="I can raid on">{days}</div></div>'
                 f'{selects}</div>', label='Filters')


def results(filtered: bool) -> str:
    """The count line and the empty results: the API answers no recruiting guild (guild_directory_fixtures.recruiting)."""
    words = 'guilds fit your filters, best fit first' if filtered else 'guilds recruiting, best fit first'
    count = f'<div class="dir-count" role="status"><span class="n">0</span><span class="w">{words}</span></div>'
    if filtered:
        empty = ('<div class="dir-empty"><p class="strong" style="font-weight:600">No recruiting guild fits these filters.</p>'
                 '<p class="muted" style="font-size:14px;line-height:20px">Fewer days or any class usually finds some.</p>'
                 f'<div class="more">{_act("Clear filters")}</div></div>')
    else:
        empty = EmptyState('No guild is recruiting yet.')
    return count, empty


def landing(signed_in: bool):
    """Signed in, the lookup starts on the account's first guild's region and ruleset (US PvP) and the class filter on the alt's."""
    if signed_in:
        rows = [Row(n, f'{r.upper()} {D.RULESET_WORD[rs]} &middot; {D.MINE_SEEN[n][1]} members', trail=Tag(rank.title(), 'muted'),
                    lead=f'<img src="{emblem(D.MINE_SEEN[n][0])}" alt="" width="28" height="28" style="width:28px;height:28px;object-fit:contain">')
                for n, r, rs, rank in D.MINE]
        middle = Section('Your guilds', Rows(rows, open_=True), panel=True)
    else:  # a player already in a guild is not asked to run one
        middle = Section('Run a guild?', f'<div class="dir-col"><p {_PROSE}>{_OFFICER_LINE}</p>{Button("Sign in with Battle.net")}</div>', panel=True)
    count, empty = results(signed_in)
    directory = (f'<section aria-label="Recruiting guilds" style="display:flex;flex-direction:column;gap:16px">{count}'
                 f'<div class="dir-body"><div>{empty}</div><div>{filters(D.ALT[1] if signed_in else None)}</div></div>'
                 f'<div class="dir-below">{lookup("PvP" if signed_in else "Normal")}{middle}{top_guilds()}</div></section>')
    body = PageHeader('Recruiting guilds', meta=['Guilds that need your class on nights you can raid.']) + Page('ledger', directory)
    who = (D.ALT[0], D.ALT[1], f'{D.ALT[1].title()} &middot; {D.ALT[2]}') if signed_in else None
    return build_page('Recruiting guilds', _view(body) + _CSS, 'Guild', who)


def join():
    name, cls, race, level = D.JOINER
    inviter = (f'<p style="display:inline-flex;align-items:center;gap:6px;font-size:15px">{crest_img(D._class_of(D.INVITER), 24)}'
               f'<b style="color:{C[D._class_of(D.INVITER)]}">{D.INVITER}</b> invited you to join.</p>')
    you = f'<div style="width:100%">{Rows([Row(f"You join as {name}", f"Level {level} {race} {cls.title()}", lead=crest_img(cls, 32), title_color=C[cls], link=False)], open_=True)}</div>'
    lines = ('<div style="display:flex;flex-direction:column;gap:4px"><p class="t-small">Joining by this link verifies you at once. No officer has to approve you.</p>'
             '<p class="t-small">Joining puts your characters on its roster and shares your gear with its officers; you can change that on your account.</p></div>')
    buttons = f'<div class="dir-btns">{_act(f"Join {GUILD}", primary=True)}{Button("Not now", tone="ghost")}</div>'
    section = Section('Your invite', f'<div class="dir-col">{inviter}{you}{lines}{buttons}</div>', panel=True, frame='framed')
    head = PageHeader(GUILD, '', Emblem(gd.FACTION, 64), meta=[f'PvP US &middot; {gd.RAIDERS} members on Forever Sixty'])
    return build_page('Join a guild', _view(head + PageForm(section)) + _CSS, 'Guild', (name, cls, f'{cls.title()} &middot; {level}'))


def claim():
    state = (f'<div class="dir-col"><p style="font-size:15px">You hold {GUILD}.</p>'
             f'{_act("Release claim").replace("class=\"btn\"", "class=\"backlink\"")}</div>')
    nxt = (f'<div class="dir-btns">{Button("Approve your officers and members", primary=True)}{Button("Make an invite link")}'
           f'{Button("Plan an event")}{Button("Add the Discord bot")}</div>'
           '<p class="t-small" style="padding-top:12px">Events and the Discord bot are part of the Guild and Raid guild plans.</p>')
    rules = '<ul class="dir-list">' + ''.join(f'<li>{r}</li>' for r in _CLAIM_RULES) + '</ul>'
    main = Section('Claim', state, panel=True, frame='framed') + Section('Next', nxt, panel=True)
    rail = Section('How claiming works', rules, panel=True)
    head = PageHeader(f'{GUILD} &middot; your claim', crumb=f'<a href="#">&lsaquo; {GUILD}</a>')
    return build_page('Claim', _view(head + Page('split', main, rail, panels=True)) + _CSS, 'Guild', (D.CLAIMANT, 'hunter', 'Beast Mastery Hunter &middot; 60'))


PAGES: dict = {'web-guild-landing-out': lambda: landing(False), 'web-guild-landing-in': lambda: landing(True),
               'web-guild-join': join, 'web-guild-claim': claim}
