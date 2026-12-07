"""Mock batch 4a: the account and sign-in in the directions system (plan 2026-11-09-redesign).

Data and copy, never invented: design/mocks/data/premium-facts.json (node design/mocks/premium_facts.mjs: the account,
sign-in and Discord copy), setup-facts.json (the paired device's status line) and web/tests/e2e/fixtures/home/me-60.json
(the signed-in account). Drawn by prims.py.
"""
import json
from html import escape
from pathlib import Path

import data as D
from common import write
from prims import PRIMS_CSS, facts, panel, player_cell, row_list, tag
from style import footer, header, medallion, page, titlebar

DATA = Path(__file__).resolve().parent.parent / 'data'
P = json.loads((DATA / 'premium-facts.json').read_text())
SETUP = json.loads((DATA / 'setup-facts.json').read_text())
ME = json.loads((D.ROOT / 'web/tests/e2e/fixtures/home/me-60.json').read_text())
VIEWER = ('Thandrel', 'warrior', 60)

ACC_CSS = PRIMS_CSS + '''
.ac{padding-top:6px}
.msg{max-width:560px;margin:22px 0 0}.msg h2{font-size:28px;margin-bottom:10px}.msg p{margin-top:8px}
'''


def account_page() -> str:
    a = P['account']
    user = ME['user']
    chars = row_list([(medallion(c['class'].lower(), 34), f'<span style="color:{D.CLASS_COLOR[c["class"].lower()]}">{escape(c["name"])}</span>',
                       f'Level {c["level"]} {escape(c["race"])} {escape(c["spec"])} {escape(c["class"])}',
                       f'item level {c["item_level"]}') for c in ME['characters']])
    you = facts([('BattleTag', f'<b class="strong">{escape(user["battletag"])}</b>'), ('Sign-in', 'Battle.net')])
    you += f'<p style="margin-top:12px"><a class="btn2" href="#">{escape(a["signOut"])}</a></p>'
    guild = ME['characters'][0].get('guild') or {}
    g0 = ME['guilds'][0]
    plan = facts([('Now', escape(P['account_plan']['head']['names']['free'])), (a['guildLabel'], f'{escape(g0["name"])} &middot; {escape(g0["rank"])}')])
    devices = row_list([('', escape(SETUP['devices'][0]['name']), escape(SETUP['device_status'][0].split(' · ', 1)[1]), '<a href="#" class="muted">Remove</a>')])
    discord = (f'<p>{escape(P["discord_link"]["linkedLead"])} <b class="strong">hunthrop</b></p>'
               f'<p style="margin-top:10px"><a class="btn2" href="#">{escape(P["discord_link"]["unlink"])}</a></p>')
    ds = a['deleteSection']
    delete = (f'<p style="font-size:14px">{escape(ds["line"])}</p><p style="margin-top:12px">'
              f'<a class="btn2" href="#" style="background:transparent;border-color:#c0392b;color:#f0736b">{escape(ds["button"])}</a></p>')
    main = panel('Characters', chars, framed=True) + panel(a['devicesLabel'], devices, action=f'<a href="#">{escape(a["downloadCompanion"])} &rsaquo;</a>') + panel('Discord', discord)
    rail = panel(a['youLabel'], you) + panel(a['planLabel'], plan, action='<a href="#">See plans &rsaquo;</a>') + panel(ds['title'], delete)
    band = titlebar(None, a['title'], '', top=header(*VIEWER, ''))
    body = band + f'<main class="w ac"><div class="twocol"><div>{main}</div><aside>{rail}</aside></div></main>' + footer()
    return page('Forever Sixty, account', ACC_CSS, body)


def login_page() -> str:
    s = P['signin']
    body = (titlebar(None, s['title'], '', top=header('', 'warrior', None, '').replace('<span class="nm" style="color:#C69B6D"></span>', ''))
            + f'<main class="w ac"><div class="msg card pad">'
            f'<p><a class="btn" href="#">Sign in with Battle.net</a></p><p class="muted" style="font-size:13.5px;margin-top:14px">{escape(s["privacy"])}</p></div></main>'
            + footer())
    return page('Forever Sixty, sign in', ACC_CSS, body)


def build() -> None:
    write('b4-account', account_page())
    write('b4-login', login_page())


if __name__ == '__main__':
    build()
