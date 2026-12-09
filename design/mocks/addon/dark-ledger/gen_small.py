"""design/mocks/addon/dark-ledger/gen_small.py

The boards for the addon's parts outside the window (the chip, the minimap button, tooltips, chat, the
marks it draws on the client's own frames, the doors on the guild frame and character pane), Settings,
the state sheet, and the texture plan. Shares every helper with gen.py.
"""
from gen import btn, crest, glyph, icon, link, page, plate, write_glyph_css

SEAL = '<img src="assets/art/seal.webp" alt="" style="width:{0}px;height:{0}px;border-radius:50%;flex:none">'
WAX = '<img src="assets/art/boost-{0}-tiny-32.webp" alt="" style="width:{1}px;height:{1}px;flex:none;vertical-align:-3px">'


def chip(text, more="", dim=False):
    body = f'<span{" class=f" if dim else ""}>{text}</span>'
    extra = f'<span class="more">{more}</span>' if more else ""
    return f'<span class="chip"{" style=opacity:.55" if dim else ""}>{crest("hunter", 22)}{body}{extra}</span>'


def tooltip(lines, width=""):
    style = f' style="width:{width}px"' if width else ""
    return f'<div class="tt stand"{style}>{"".join(lines)}</div>'


def section(title, inner, cap=""):
    return (f'<div><div class="ph" style="margin-bottom:10px"><h2>{title}</h2></div>{inner}'
            f'{f"<p class=cap>{cap}</p>" if cap else ""}</div>')


def native_slot(stem, q, mark=""):
    return (f'<span style="position:relative;display:inline-block;width:37px;height:37px;box-shadow:0 0 0 1px var(--client-black),inset 0 0 0 1px var(--client-slot-rim)">'
            f'<img src="assets/icons/{stem}.webp" style="width:37px;height:37px;display:block;box-shadow:inset 0 0 0 2px {q}">{mark}</span>')


ARROW = ('<i style="position:absolute;left:1px;top:1px;width:15px;height:15px;background:var(--client-green);'
         '-webkit-mask:var(--gl-upgrade) center/contain no-repeat;filter:drop-shadow(0 0 1px var(--client-black)) drop-shadow(0 1px 0 var(--client-black))"></i>')
TARGET = ('<i style="position:absolute;right:2px;bottom:2px;width:12px;height:12px;border:solid var(--ink-gold);border-width:0 3px 3px 0;'
          'box-shadow:1px 1px 0 var(--client-black)"></i>')


def board_hooks():
    chips = "".join(f'<div class="ln" style="gap:14px;min-height:36px"><span class="m" style="width:150px;flex:none;white-space:nowrap">{label}</span>{c}'
                    f'<span class="f" style="margin-left:auto;white-space:nowrap">{opens}</span></div>' for label, c, opens in [
                        ("Raid day, signed up", chip('Onyxia\'s Lair 20:00 · <span class="up">Going</span>', "+2"), "Opens Guild"),
                        ("Raid day, no sign-up", chip('Onyxia\'s Lair 20:00 · <span class="gold">Sign up</span>', "+1"), "Opens Guild"),
                        ("An upgrade in the bags", chip('<span class="up">Equip</span> Gloves of Holy Might <span class="up">+1.6 DPS</span>'), "Opens Gear"),
                        ("A level 42 alt", chip('<span class="gold">Spend 1 point:</span> Intimidation'), "Opens Builds"),
                        ("In combat", chip("After combat", dim=True), "Does not open")])
    chip_tip = tooltip(['<div class="h w">Forever Sixty</div>', '<div class="w">Onyxia\'s Lair 20:00 · Going</div>',
                        '<div class="w">Equip Gloves of Holy Might +1.6 DPS</div>', '<div class="w">2 builds from the site</div>',
                        '<div class="mute" style="margin-top:4px">Click: open on Guild</div><div class="mute">Right-click: settings</div>'
                        '<div class="mute">Shift-drag: move</div>'])
    minimap = ('<span style="position:relative;display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;'
               'background:radial-gradient(circle,var(--client-mm-face) 55%,transparent 56%);box-shadow:0 0 0 2px var(--client-mm-ring),0 0 0 3px var(--client-mm-edge),0 2px 4px rgba(0,0,0,.7)">'
               f'{SEAL.format(22)}</span>')
    left = section("The chip, beside the minimap (Chip.lua)", f'<div class="world">{chips}</div>',
                   "Chrome leather in a pill, the ringed crest, one line, the muted +N. Hover is the client's own tooltip.")
    left += section("Minimap button (Minimap.lua)", f'<div class="world ln" style="gap:24px">{minimap}{chip_tip}</div>',
                    "The client's own minimap ring stays; inside it the LX seal replaces the teal flat seal.")

    item_tip = tooltip(['<div class="h" style="color:var(--qb-epic)">Gloves of Holy Might</div>', '<div class="w">Binds when picked up</div>',
                        '<div class="w" style="display:flex;justify-content:space-between"><span>Hands</span><span>Leather</span></div>',
                        '<div class="w">86 Armor</div>', '<div class="w">Requires Level 37</div>',
                        '<div style="color:var(--client-green)">Equip: +14 crit rating.</div>', '<div style="color:var(--client-green)">Equip: +10 Attack Power.</div>',
                        '<div style="color:var(--client-green)">Chance on hit: Smite the target for 101 to 123 Holy damage.</div>',
                        f'<div style="color:var(--client-green);display:flex;gap:4px;align-items:center">{glyph("upgrade", size=10, color="var(--client-green)")}Upgrade +1.6 DPS</div>',
                        '<div class="mute">Best at level 60</div>'], 260)
    player_tip = tooltip(['<div class="h" style="color:var(--c-hunter)">Velisandre</div>', '<div class="w">&lt;Thornwake Company&gt;</div>',
                          '<div class="w">Level 60 Night Elf Hunter</div>',
                          '<div style="color:var(--qb-rare)">Forever Score 1184</div>',
                          f'<div class="w" style="display:flex;gap:4px;align-items:center">{WAX.format(2, 14)}Supporter</div>'], 220)
    chat = ('<div class="world" style="font-family:Arial,sans-serif;font-size:13px;line-height:18px;padding:10px 12px">'
            '<div style="color:var(--client-chat-guild)">[Guild] [<span style="color:var(--c-hunter)">Velisandre</span>]: <span style="color:var(--qb-rare)">FS 1184</span> <span style="color:var(--q-poor)">·</span> pulling at 8, flasks on</div>'
            '<div style="color:var(--client-chat-whisper)">[<span style="color:var(--c-warrior)">Brannoc</span>] whispers: <span style="color:var(--qb-epic)">FS 1612</span> <span style="color:var(--q-poor)">·</span> bring fire prot</div>'
            f'<div style="color:var(--client-chat-guild)">[Guild] [<span style="color:var(--c-hunter)">Velisandre</span>]: {WAX.format(1, 14)} Velisandre is now supporting the guild on Forever Sixty</div></div>')
    mid = section("Item tooltip (ItemTooltip.lua)", f'<div class="world">{item_tip}</div>',
                  "Stays the client's tooltip: its frame, face and colours. Our lines keep the client's green arrow and green gain.")
    mid += section("Player tooltip and chat (PlayerTooltip.lua, ChatBadges.lua, Support.lua)",
                   f'<div class="world" style="display:flex;gap:14px;align-items:flex-start">{player_tip}</div>{chat}',
                   "The score keeps its tier colour. The one new texture: the boost wax seal inline (|T…:14:14|t) on the "
                   "Supporter line and the thanks line, the same seal the web's Boost pill carries.")

    marks = ('<div class="world ln" style="gap:10px">'
             f'{native_slot("inv_gauntlets_06", "var(--qb-epic)", ARROW)}{native_slot("inv_belt_18", "var(--qb-rare)", TARGET)}'
             f'{native_slot("inv_boots_plate_04", "var(--qb-rare)")}<span class="m" style="margin-left:6px">Green arrow: beats what you wear. Gold corner: upgrade to chase.</span></div>')
    talents = ('<div class="world"><div class="ln" style="gap:18px">'
               + "".join(f'<span style="position:relative;display:inline-block">{icon(s, 0, 36, True)}<span class="badge-n" '
                         f'style="position:absolute;right:-6px;top:-6px">{n}</span></span>'
                         for s, n in [("ability_hunter_beasttaming", "12"), ("ability_druid_ferociousbite", "31"), ("ability_hunter_snipershot", "44")])
               + '</div><div style="margin-top:14px"><span class="chip" style="padding:0 12px;border-radius:4px;height:26px;font-size:13px">'
               'Beast Mastery raid build · 51 of 51 · Build complete</span></div></div>')
    reward = ('<div class="world ln" style="gap:14px;align-items:flex-start">'
              f'<span style="display:flex;flex-direction:column;gap:4px;align-items:flex-start">{native_slot("inv_pants_03", "var(--qb-rare)")}'
              '<span class="label-plate"><span class="up">+2.4 DPS</span></span></span>'
              f'<span style="display:flex;flex-direction:column;gap:4px;align-items:flex-start">{native_slot("inv_misc_cape_20", "var(--qb-rare)")}'
              '<span class="label-plate"><span class="m">Sells for most</span></span></span>'
              '<span class="label-plate" style="margin-top:8px"><span class="up">+5.8 DPS</span> · <span class="gold">Best at level 60</span></span></div>')
    doors = ('<div class="world ln" style="gap:14px">'
             f'{btn(SEAL.format(14) + "Forever Sixty", "secondary")}<span class="m">On the guild frame (GuildTab.lua) and the character pane (PanelTab.lua)</span></div>')
    right = section("Character pane and bag marks (SlotMarks.lua, BagAddons.lua)", marks)
    right += section("Talent window (TalentMarks.lua, TalentGlow.lua)", talents,
                     "The order badge is the bronze tier emblem at 16 px; the strip is chrome leather.")
    right += section("Quest rewards and rolls (RewardMarks.lua)", reward)
    right += section("Doors on the client's frames", doors,
                     "The secondary bronze button with the seal. On a client frame it sits beside the client's own red buttons.")
    content = (f'<div class="cols"><div class="stack" style="width:520px">{left}</div><div class="stack" style="width:470px">{mid}</div>'
               f'<div class="stack" style="width:440px">{right}</div></div>')
    page("07-hooks", "Outside the window",
         "Everything the addon draws outside its window, enumerated from surfaces/. The client's own frames and tooltips keep "
         "their look; our parts on them take the ledger materials at their smallest size.", content)


SETTINGS = [
    ("Tooltips and marks", [("Tooltips only", "Turns off the line and every mark.", False),
                            ("Gear tips on item tooltips", "Off also hides player scores and the quest and roll marks.", True),
                            ("Marks on your bags and character pane", "", True),
                            ("Marks on the talent window", "Numbers your build in order and rings the next talent.", True),
                            ("Score badges in chat", "In LFG, Trade, guild chat and whispers.", True)]),
    ("The Forever Sixty line", [("Show the Forever Sixty line", "", True),
                                ("Hide the Forever Sixty line in combat", "When off, it fades to 25% and reads After combat.", True),
                                ("Show the minimap button", "", False)]),
    ("Guild and the site", [("Share my build with my guild", "Guildmates see your level, spec, build and gear gap.", True),
                            ("Show my Forever Score to others", "Applies after the companion's next upload.", True),
                            ("Save my character for the companion app", "", True),
                            ("Ask the group about rare drops too", "As master looter, rares as well as epics.", False)]),
]
COMMANDS = [("/fs", "the window"), ("/fs copy", "your character for the site"), ("/fs gear", "any tab by name"),
            ("/fs ready", "flasks, food and buffs"), ("/fs loot", "an item's worth to you"), ("/fs help", "every command")]


def settings_plate(title, rows, lead=False, focus_row=-1):
    html = "".join(f'<div class="r tall {"is-hover" if i == focus_row else ""}" style="grid-template-columns:1fr auto;min-height:38px">'
                   f'<span><div>{t}</div>{f"<div class=m style=font-size:10px>{h}</div>" if h else ""}</span>'
                   f'<span class="switch xs{" is-on" if on else ""}{" is-focus" if i == focus_row else ""}"></span></div>'
                   for i, (t, h, on) in enumerate(rows))
    return plate(title, f'<div class="rows">{html}</div>', lead=lead)


def board_settings():
    (first_title, first_rows), *rest = SETTINGS
    plates = settings_plate(first_title, first_rows, lead=True, focus_row=1)
    plates += "".join('<div style="height:8px"></div>' + settings_plate(t, r) for t, r in rest)
    commands = "".join(f'<div class="ln" style="min-height:18px"><span class="st" style="width:62px">{c}</span><span class="m">{d}</span></div>'
                       for c, d in COMMANDS)
    side = (plate("Commands", commands) + '<div style="height:8px"></div>'
            + plate("", f'<div class="ln">{btn("Reset positions", "secondary")}</div><p class="m" style="margin-top:6px">The line, the minimap button and the window.</p>'))
    canvas = (f'<div style="width:700px;padding:14px 16px;background:var(--grain),var(--surface-canvas)">'
              f'<div class="ln" style="gap:10px;margin-bottom:10px">{SEAL.format(30)}<span style="font-family:var(--font-display);font-size:var(--fs-title)">Forever Sixty</span>'
              '<span class="m" style="margin-left:auto">2.0.61</span></div>'
              f'<div style="display:grid;grid-template-columns:400px 1fr;gap:8px;align-items:start"><div>{plates}</div><div>{side}</div></div></div>')
    frame = ('<div style="display:flex;background:var(--client-panel);box-shadow:0 0 0 1px var(--client-black),0 0 0 2px var(--client-edge),0 12px 30px rgba(0,0,0,.6)">'
             '<div style="width:150px;padding:14px 10px;background:var(--client-list);color:var(--client-gold);font-family:Arial,sans-serif;font-size:13px;line-height:24px">'
             '<div style="color:var(--client-mute)">Game</div><div style="color:var(--client-mute)">AddOns</div>'
             '<div style="background:var(--client-sel);color:var(--q-common);padding-left:6px">Forever Sixty</div></div>'
             f'{canvas}</div>')
    page("08-settings", "Settings (Settings.lua)",
         "The client's own Settings window (its list and frame, drawn here as a stand-in) holds one canvas of ours, in the "
         "window's materials: the seal and title, the three shipped sections as plates (the first one ornate), the ledger Switch "
         "(bronze and gilt when on), the commands, and Reset positions as the secondary bronze button.", frame)


def board_states():
    def cell(label, inner):
        return f'<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span class="f s" style="font-size:10px">{label}</span>{inner}</div>'

    states = [("rest", ""), ("hover", "is-hover"), ("focus", "is-focus"), ("pressed", "is-active"), ("disabled", "is-disabled")]
    grid = lambda items: f'<div class="ln" style="gap:22px;align-items:flex-end;min-height:48px">{"".join(items)}</div>'
    b_primary = grid(cell(n, btn("Send to guild", "primary", "xs", s)) for n, s in states)
    b_secondary = grid(cell(n, btn("Follow", "secondary", "xs", s)) for n, s in states)
    quiet = grid(cell(n, f'<a class="quiet {s}">Full log<i class="chev"></i></a>') for n, s in states)
    close = grid(cell(n, f'<span class="btn secondary sq {s}"><span class="face"><i class="xg"></i></span></span>') for n, s in states[:4])
    tabs = grid([cell("tabs: on, hover, rest, waiting dot, no data", '<div class="tabs sm" style="width:360px">'
                      '<span class="tab is-on">Me</span><span class="tab is-hover">Builds</span><span class="tab">Rotation</span>'
                      '<span class="tab">Gear <span class="dot"></span></span><span class="tab is-dim" style="opacity:.4">Officer</span></div>')])
    seg = grid([cell("segmented: on, hover, pressed", '<span class="seg xs"><span class="opt is-on">Going</span><span class="opt is-hover">Late</span>'
                     '<span class="opt is-active">Bench</span><span class="opt">Maybe</span></span>')])
    rows = ('<div style="width:420px">' + "".join(
        f'<div class="r {c}" style="grid-template-columns:1fr 50px 40px"><span>{t}</span><span class="num qr">1377</span><span class="num">92%</span></div>'
        for t, c in [("Rest", ""), ("Hover: raised, gilt hairlines", "is-hover"), ("Your own row: oxblood, edge", "is-own"),
                     ("Focus: gold ring", "is-focus")]) + '</div>')
    fields = grid([cell("field", '<span class="input xs ph" style="width:130px">Paste a build code</span>'),
                   cell("focus", '<span class="input xs is-focus" style="width:130px">FS1:70938:hunter<span class="caret-i"></span></span>'),
                   cell("error", '<span class="input xs is-error" style="width:130px">FS1:70938:hun</span>')])
    toggles = grid([cell("switch off", '<span class="switch xs"></span>'), cell("on", '<span class="switch xs is-on"></span>'),
                    cell("focus", '<span class="switch xs is-on is-focus"></span>'), cell("check off", '<span class="check xs"></span>'),
                    cell("on", '<span class="check xs is-on"></span>'), cell("disabled", '<span class="check xs is-on is-disabled"></span>')])
    loading = plate("Your sim", f'<div class="ln" style="gap:8px">{btn("<i class=spin></i>Queued", "secondary", "xs", "is-busy")}'
                    '<span class="m">Sends when the companion runs</span></div>')
    empty = plate("Last raid", '<p class="m">No raid yet. The companion app brings it in.</p>')
    error = plate("Ratings", '<div class="ln" style="gap:8px;align-items:flex-start"><span class="down st">!</span>'
                  '<span>The Forever Sixty Data addon could not be read. Update both addons.</span></div>')
    left = (section("Buttons: primary oxblood enamel, secondary bronze, quiet gilt link",
                    b_primary + b_secondary + quiet)
            + section("Close button (WoW's top-right place)", close) + section("Tabs and segmented", tabs + seg))
    right = (section("Rows", rows) + section("Fields and toggles", fields + toggles)
             + section("Loading, empty, error", f'<div class="stack" style="gap:8px;width:420px">{loading}{empty}{error}</div>'))
    content = f'<div class="cols"><div class="stack" style="width:640px">{left}</div><div class="stack" style="width:460px">{right}</div></div>'
    page("09-states", "Every state",
         "The ledger's states at addon size. Hover brightens the rim, focus is a gold ring outside the object, pressed inverts the "
         "bevel and sinks the face 1 px, disabled dulls the metal. Oxblood is the primary enamel and the own row only. In the "
         "client, focus follows the window's keyboard (Left and Right on tabs, Tab between controls).", content)


if __name__ == "__main__":
    write_glyph_css()
    board_hooks()
    board_settings()
    board_states()
