"""design/mocks/addon/dark-ledger/gen.py

Writes the addon's dark ledger boards (one HTML file per board) from shared component helpers, so every
window, plate, row and control is the same markup. Run: python3 gen.py, then node shoot.mjs.
Copy follows addon/ForeverSixty/Locale.lua; data is the mock character used on every earlier addon board.
"""
import base64
from pathlib import Path

HERE = Path(__file__).parent
TABS = [("Me", "character"), ("Builds", "planner"), ("Gear", "bis"), ("Rotation", "sim"),
        ("Guild", "guild"), ("Officer", "manage")]


def write_glyph_css() -> None:
    """Glyph masks as data URIs: Chromium refuses file:// mask images, and the board must stand alone."""
    rules = []
    for svg in sorted((HERE / "assets").glob("**/*.svg")):
        data = base64.b64encode(svg.read_bytes()).decode()
        rules.append(f'--gl-{svg.stem}:url("data:image/svg+xml;base64,{data}");')
    (HERE / "glyphs.css").write_text(":root{" + "".join(rules) + "}\n")


def icon(stem, q=0, size=20, bare=False):
    cls = "ic bare" if bare else f"ic q{q}" if q else "ic"
    return f'<span class="{cls}" style="--s:{size}px"><img src="assets/icons/{stem}.webp" alt=""></span>'


def crest(cls_slug, size, ring="h"):
    return (f'<span class="crest {ring}" style="width:{size}px;height:{size}px">'
            f'<img src="assets/crests/{cls_slug}.webp" alt=""></span>')


def glyph(name, family="", size=14, color="currentColor"):
    return (f'<i style="display:inline-block;flex:none;width:{size}px;height:{size}px;background:{color};'
            f'-webkit-mask:var(--gl-{name}) center/contain no-repeat"></i>')


def btn(label, kind="primary", size="xs", state=""):
    return f'<span class="btn {kind} {size} {state}"><span class="face">{label}</span></span>'


def link(label, chev=True):
    return f'<a class="quiet">{label}{"<i class=chev></i>" if chev else ""}</a>'


def meter(pct, color="var(--c-hunter)", width=150):
    return f'<span class="meter sm" style="width:{width}px"><i style="width:calc({pct}% - 2px);--c:{color}"></i></span>'


def plate(title, body, note="", lead=False, extra=""):
    corners = "".join(f'<i class="gc {c}"></i>' for c in ("tl", "tr", "bl", "br")) if lead else ""
    head = f'<div class="ph"><h2>{title}</h2><span class="note">{note}</span></div>' if title else ""
    return f'<section class="pl{" lead" if lead else ""} {extra}">{corners}{head}{body}</section>'


def tray(title, band_note, end, body, extra=""):
    return (f'<section class="pl tray {extra}"><div class="bandx"><h2>{title}</h2><span>{band_note}</span>'
            f'<span class="end">{end}</span></div><div class="inner">{body}</div></section>')


def window(active, meta, left, right, foot_left="", foot_right="", dots=("Gear",), dim=(),
           who_sub="Level 60 Hunter · Thornwake Company", body_cls=""):
    tabs = "".join(
        f'<span class="tab{" is-on" if name == active else ""}{" is-dim" if name in dim else ""}">'
        f'<i class="g" style="-webkit-mask:var(--gl-{g}) center/contain no-repeat"></i>{name}'
        f'{"<span class=dot></span>" if name in dots else "<span class=dot-slot></span>"}</span>' for name, g in TABS)
    foot = (f'<div class="foot"><span>{foot_left}</span><span class="end">{foot_right}</span></div>'
            if foot_left or foot_right else "")
    return f"""
<div class="win">
  <div class="tbar-wrap"><div class="tbar-rim"></div><div class="tbar"></div>
    <div class="tbar-in">
      <span class="brand"><img src="assets/art/seal.webp" alt="">Forever Sixty</span>
      <span class="who">{crest("hunter", 26)}<span><div class="nm">Velisandre</div><div class="sub">{who_sub}</div></span></span>
      <span class="btn secondary sq"><span class="face"><i class="xg"></i></span></span>
    </div>
  </div>
  <div class="thead"><div class="tabs">{tabs}</div><span class="meta">{meta}</span></div>
  <div class="body {body_cls}"><div class="col">{left}</div><div class="col">{right}</div></div>
  {foot}
</div>"""


def page(name, title, lede, content):
    html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="vendor/ledger.css"><link rel="stylesheet" href="glyphs.css"><link rel="stylesheet" href="addon.css"></head>
<body class="sheet"><div class="board" id="board"><h1>{title}</h1><p class="lede">{lede}</p>{content}</div></body></html>
"""
    (HERE / f"{name}.html").write_text(html)


def grid_rows(cols, rows, head=None, cls=""):
    out = []
    if head:
        out.append(f'<div class="r hd" style="grid-template-columns:{cols}">{"".join(f"<span>{h}</span>" for h in head)}</div>')
    for row in rows:
        extra = ""
        if isinstance(row, tuple) and len(row) == 2 and isinstance(row[1], str) and row[1].startswith("is-"):
            row, extra = row
        out.append(f'<div class="r {cls} {extra}" style="grid-template-columns:{cols}">{"".join(f"<span>{c}</span>" for c in row)}</div>')
    return f'<div class="rows">{"".join(out)}</div>'


# ---- 01 Me --------------------------------------------------------------------------------------
def score_plate():
    parts = [("Gear", 82, "410 of 500", ""), ("Experience", 54, "380 of 700", ""), ("Parses", 38, "228 of 600", ""),
             ("Attendance", 60, "120 of 200", ""), ("Preparation", 46, "46 of 100", "2 flasks missed")]
    rows = "".join(
        f'<div class="r" style="grid-template-columns:82px 116px 1fr auto">'
        f'<span class="m">{n}</span><span>{meter(p, width=110)}</span><span class="m s">{x}</span><span class="num">{v}</span></div>'
        for n, p, v, x in parts)
    body = (f'<div class="ln" style="gap:8px;margin:2px 0 6px"><span class="big qr">1184</span>'
            f'<span class="qr st">Rare</span><span class="m">316 to Epic (1500)</span></div><div class="rows">{rows}</div>')
    return plate("Forever Score", body, "22 fights")


def last_raid_plate():
    data = [("Lucifron", 71, "qr", "Downtime 18 s", 0, '<span class="down">No flask</span>'),
            ("Magmadar", 64, "qr", "Downtime 24 s", 0, '<span class="down">No flask</span>'),
            ("Gehennas", 83, "qe", "Low output", 0, "All up"), ("Garr", 58, "qr", "Downtime 31 s", 0, "All up"),
            ("Baron Geddon", 77, "qr", "Dead early 42 s", 1, "All up"), ("Shazzrah", 88, "qe", "Downtime 4 s", 0, "All up"),
            ("Sulfuron Harbinger", 69, "qr", "Downtime 15 s", 0, "All up"), ("Golemagg", 92, "qe", "Standing in fire", 0, "All up")]
    rows = [(b, f'<span class="num {q} st" style="display:block">{p}</span>', f'<span class="m">{l}</span>',
             f'<span class="num {"down" if d else "m"}" style="display:block">{d}</span>', c) for b, p, q, l, d, c in data]
    rows[3] = (rows[3], "is-hover")
    body = grid_rows("118px 34px 1fr 30px 70px", rows, ["Boss", '<span class="num" style="display:block">Parse</span>',
                     "Biggest loss", '<span class="num" style="display:block">Died</span>', "Consumables"])
    body += ('<div class="ln" style="margin-top:6px"><span>Median <b class="qr">74</b></span><span class="sep">·</span>'
             '<span class="m">best Golemagg 92 · worst Garr 58</span><span style="margin-left:auto">'
             f'{link("Full log")}</span></div>')
    return plate("Last raid", body, "Molten Core · Tue 15 Dec · 8 of 10")


def right_now_plate():
    rows = [
        (icon("inv_misc_head_dragon_black", 0, 24), 'Onyxia\'s Lair · in 3 h 12 min',
         '<span class="up">Going</span> · <span class="m">Phase 2 ranged, west</span>', "Guild"),
        (icon("inv_gauntlets_06", 4, 24), '<span class="qe">Gloves of Holy Might</span> <span class="up">+1.6 DPS</span>',
         '<span class="m">Hands · in your bags</span>', "Gear"),
        (icon("ability_hunter_runningshot", 0, 24), 'Garr: 74% followed',
         '', "Rotation"),
        (icon("ability_druid_ferociousbite", 0, 24), 'Beast Mastery raid build',
         '', "Builds"),
    ]
    html = "".join(
        f'<div class="r tall" style="grid-template-columns:28px 1fr auto"><span>{i}</span>'
        f'<span><div>{a}</div><div class="s" style="font-size:10px">{b}</div></span><span>{link(t)}</span></div>'
        for i, a, b, t in rows)
    return plate("Right now", f'<div class="rows">{html}</div>', lead=True)


def sim_plate():
    body = (f'<div class="ln" style="gap:6px"><span class="big">950.6</span><span class="st">DPS</span><span class="m">±0.5</span></div>'
            f'<div class="ln" style="margin-top:6px"><span class="m">8 upgrades</span>'
            f'<span style="margin-left:auto">{link("Gear")}</span></div>'
            f'<div class="ln" style="margin-top:8px"><span class="m">Mon 14 Dec</span>'
            f'<span style="margin-left:auto">{btn("Sim again", "secondary")}</span></div>')
    return plate("Your sim", body)


def board_me():
    w = window("Me", "<b>Hunter</b> · level 60", score_plate() + last_raid_plate(),
               right_now_plate() + sim_plate(), foot_right="Synced 14 min ago")
    page("01-me", "Window, Me tab",
         "The addon's one window (Hub.lua, HubFrame.lua, MeFrame.lua) in the dark ledger. "
         "<b>Title bar</b> is the web's top bar: chrome leather, the LX seal and wordmark at the left, the character chip at "
         "the right, one torn edge over the canvas; it is the drag handle, and the close button sits where WoW puts it. "
         "<b>Tabs</b> are the web's TabStrip (gold underline, candle glow). <b>Plates</b> are the web's Plate: the plain tray, "
         "and one ornate lead plate per tab with the gilt corners.", w)


# ---- 01b Me, first open (Onboarding) --------------------------------------------------------------
def board_setup():
    steps = [
        ("1", "Pick your spec", "Beast Mastery, from the Builds tab", "Builds", "planner", "is-done"),
        ("2", "Hover an item you wear", "Eaglehorn Long Bow, below", "Gear", "bis", ""),
        ("3", "Get the companion app", "foreversixty.gg/app", "Copy address", "", ""),
    ]
    rows = ""
    for n, t, o, tab, g, st in steps:
        done = st == "is-done"
        mark = (f'<span class="badge-n" style="width:20px;height:20px">{glyph("check", "line/", 11, "var(--ink-badge)")}</span>'
                if done else f'<span class="badge-n" style="width:20px;height:20px">{n}</span>')
        rows += (f'<div class="r tall" style="grid-template-columns:24px 1fr auto">{mark}'
                 f'<span><div class="{"m" if done else ""}">{t}</div><div class="s m" style="font-size:10px">{o}</div></span>'
                 f'<span>{link(tab)}</span></div>')
    tip = ('<div class="tt" style="margin-top:8px;max-width:100%"><div class="h qr">Eaglehorn Long Bow</div>'
           '<div>Binds when equipped</div><div class="lr"><span>Ranged</span><span>Bow</span></div>'
           '<div class="lr"><span>40 - 76 Damage</span><span>Speed 1.80</span></div>'
           '<div>(32.2 damage per second)</div><div>+10 Agility</div><div>+4 Stamina</div><div>Requires Level 58</div>'
           '<div style="color:var(--client-green)">Upgrade: Striker\'s Mark +21.1 DPS</div></div>')
    right = plate("Set up", f'<div class="rows">{rows}</div>{tip}', "1 of 3 done", lead=True)
    left = plate("Where you stand", (
        '<div class="r" style="grid-template-columns:86px 156px 1fr"><span class="m">Experience</span>'
        f'<span>{meter(100, width=150)}</span><span class="num">Level 60</span></div>'
        '<div class="r" style="grid-template-columns:86px 156px 1fr"><span class="m">Build</span>'
        f'<span>{meter(100, width=150)}</span><span class="num">51 of 51</span></div>'
        '<div class="r" style="grid-template-columns:86px 156px 1fr"><span class="m">Gear</span>'
        f'<span>{meter(50, width=150)}</span><span class="num">8 of 16</span></div>'
        '<div class="r" style="grid-template-columns:86px 1fr"><span class="m">Professions</span><span>Leatherworking 300 · Skinning 300</span></div>'))
    left += plate("Your score, logs and sims", '<p class="m" style="margin-bottom:8px">They come in through the companion app.</p>'
                  f'<div class="ln">{btn("Copy the address", "secondary")}</div>')
    w = window("Me", "<b>Beast Mastery</b> · level 60", left, right, foot_left="/fs tour", foot_right="No companion", dots=("Builds",))
    page("01b-me-setup", "Window, Me tab on the first open",
         "Onboarding.lua and TourExample.lua: the first login of a tour version opens Me with Set up in the lead plate. "
         "The three steps are a real sequence, so they carry the bronze number emblem (the tier plate's emblem at 20 px); a done "
         "step turns to a check. The worn item's tooltip stays the client's own, with our one line added.", w)


# ---- 02 Gear (BiS) --------------------------------------------------------------------------------
GEAR_L = [("inv_helmet_09", 4, "Black Dragonscale Helm", "Head", False),
          ("inv_jewelry_necklace_04", 3, "Pendant of Celerity", 'Neck · <span class="up">+1.9 DPS</span>', False),
          ("inv_shoulder_06", 4, "Theramore Pauldrons", "Shoulder", False),
          ("inv_misc_cape_20", 3, "Cape of the Black Baron", 'Back · <span class="up">+2.6 DPS</span>', False),
          ("inv_chest_leather_08", 4, "Dawn Armor", f'<span class="ln" style="gap:3px;min-height:0">{glyph("check", size=9, color="var(--metal-gilt)")}Chest · <span class="down">No enchant</span></span>', False),
          ("inv_bracer_07", 3, "Slashclaw Bracers", f'<span class="ln" style="gap:3px;min-height:0">{glyph("check", size=9, color="var(--metal-gilt)")}Wrist · <span class="gold">beats the pick</span></span>', False),
          ("inv_spear_05", 3, "Legionite Glaive", 'Main hand · <span class="up">+2.7 DPS</span>', False),
          ("inv_weapon_bow_10", 4, "Striker's Mark", 'Ranged · <span class="up">+21.1 DPS</span>', False)]
GEAR_R = [("inv_gauntlets_06", 4, "Gloves of Holy Might", 'Hands · <span class="up">+1.6</span> in bags', True),
          ("inv_belt_18", 3, "Marksman's Girdle", 'Waist · <span class="up">+3.4 DPS</span>', False),
          ("inv_pants_03", 4, "Sentinel's Chain Leggings", "Legs", False),
          ("inv_boots_plate_04", 3, "Windreaver Greaves", 'Feet · <span class="up">+2.4 DPS</span>', False),
          ("inv_jewelry_ring_35", 4, "Don Julio's Band", "Finger", False),
          ("inv_jewelry_ring_01", 3, "Cutthroat's Signet", 'Finger · <span class="up">+3.2 DPS</span>', False),
          ("inv_misc_armorkit_09", 3, "Blackhand's Breadth", "Trinket", False),
          ("inv_misc_gem_bloodstone_01", 3, "Heart of Wyrmthalak", "Trinket", False)]
QCLS = {2: "qu", 3: "qr", 4: "qe"}


def slot(s, q, n, why, up, right=False):
    mark = '<i class="mark-up"></i>' if up else ""
    if "<" not in why:
        why = f'<span class="ln" style="gap:3px;min-height:0;{"justify-content:flex-end" if right else ""}">{glyph("check", size=9, color="var(--metal-gilt)")}{why}</span>'
    return (f'<div class="slot{" r2" if right else ""}"><span style="position:relative;display:inline-flex">{icon(s, q, 32)}{mark}</span>'
            f'<span style="min-width:0"><div class="nm {QCLS[q]}">{n}</div><div class="why">{why}</div></span></div>')


def board_gear():
    levels = "".join(f'<span class="tab{" is-on" if l == "60" else ""}">{l}</span>' for l in ("20", "30", "40", "50", "60"))
    conds = '<span class="tab is-on">Raid-ready</span><span class="tab">Bare</span>'
    doll = "".join(slot(*GEAR_L[i]) + slot(*GEAR_R[i], right=True) for i in range(8))
    lead = plate("", f'<div class="ln" style="justify-content:space-between;margin-bottom:8px">'
                 f'<span class="ln"><span class="m s" style="font-size:10px">Level</span><span class="tabs sm">{levels}</span></span>'
                 f'<span class="tabs sm">{conds}</span></div><div class="doll">{doll}</div>'
                 '<div class="ln" style="margin-top:6px"><span class="down">No enchant: Chest</span>'
                 f'</div>', lead=True)
    more = [("inv_misc_cape_20", 3, "Cape of the Black Baron", "Back · Stratholme", "+2.6"),
            ("inv_boots_plate_04", 3, "Windreaver Greaves", "Feet · World drop", "+2.4"),
            ("inv_jewelry_necklace_04", 3, "Pendant of Celerity", "Neck · World drop", "+1.9"),
            ("inv_gauntlets_06", 4, "Gloves of Holy Might", "Hands · in your bags", "+1.6")]
    more_rows = "".join(f'<div class="r" style="grid-template-columns:22px 1fr auto;min-height:23px">{icon(s, q, 18)}'
                        f'<span><span class="{QCLS[q]}">{n}</span> <span class="m">· {w}</span></span><span class="up num">{g} DPS</span></div>'
                        for s, q, n, w, g in more)
    left = lead + plate("More upgrades", f'<div class="rows">{more_rows}</div>')
    ups = [("inv_weapon_bow_10", 4, "Striker's Mark", "Ranged · Molten Core · Magmadar", "+21.1"),
           ("inv_belt_18", 3, "Marksman's Girdle", "Waist · Blackrock Spire · Urok Doomhowl", "+3.4"),
           ("inv_jewelry_ring_01", 3, "Cutthroat's Signet", "Finger · Pix Xizzix", "+3.2"),
           ("inv_spear_05", 3, "Legionite Glaive", "Main hand · Crafted · Blacksmithing", "+2.7")]
    up_rows = "".join(f'<div class="r tall" style="grid-template-columns:26px 1fr auto;align-items:start">{icon(s, q, 22)}'
                      f'<span><div class="{QCLS[q]}">{n}</div><div class="m" style="font-size:10px;line-height:13px">{w}</div></span>'
                      f'<span class="up num">{g} DPS</span></div>' for s, q, n, w, g in ups)
    w_rows = [("Hit rating", "1.41", "0.84"), ("Agility", "1.00", "0.60"), ("Crit rating", "0.99", "0.59"),
              ("Intellect", "0.47", "0.28"), ("Ranged attack power", "0.28", "0.17")]
    weights = grid_rows("1fr 48px 78px", [(a, f'<span class="num" style="display:block">{b}</span>',
                                           f'<span class="num m" style="display:block">{c}</span>') for a, b, c in w_rows],
                        ["Stat", '<span class="num" style="display:block">Weight</span>', '<span class="num" style="display:block">DPS per point</span>'])
    weights += '<div class="m" style="margin-top:5px;font-size:10px">1 Agility = 0.60 DPS · Ranged hit 6% of the 9% cap</div>'
    src = [("Dungeon", 16, True), ("Crafted", 13, True), ("Raid", 9, True), ("Reputation", 12, True),
           ("World drop", 14, True), ("Vendor", 13, True), ("Quest", 16, True), ("PvP", 8, False)]
    src_html = "".join(f'<div class="ln" style="min-height:20px"><span class="check xs{" is-on" if on else ""}"></span>'
                       f'<span class="{"" if on else "m"}" style="flex:1">{n}</span><span class="num m">{c}</span></div>' for n, c, on in src)
    right = (plate("Upgrades", f'<div class="rows">{up_rows}</div>', "+38.9 DPS in all")
             + plate("Stat weights", weights, "Beast Mastery, raid")
             + plate("Sources", f'<div style="display:grid;grid-template-columns:1fr 1fr;column-gap:16px">{src_html}</div>'))
    w = window("Gear", "<b>8 of 16 best in slot</b>", left, right, foot_right="",
               body_cls="gear")
    page("02-gear", "Window, Gear tab (best in slot)",
         "GearTabView.lua, GearEnchants.lua, StatWeights.lua. The doll is the web's paperdoll language at addon size: each item "
         "in a metal socket with its quality border, two columns as the character pane lays them out. Level and Raid-ready or Bare "
         "are the web BiS page's own tabs, not buttons. Sources use the ledger checkbox (bronze when on).", w)


# ---- 03 Builds ------------------------------------------------------------------------------------
def build_block(icon_stem, spec, blurb, entries):
    rows = ""
    for title, split, why, state in entries:
        action = (f'<span class="st" style="color:var(--ink-name)">Following</span>' if state == "following"
                  else btn("Follow", "secondary"))
        rows += (f'<div class="r tall {"is-own" if state == "following" else ""}" style="grid-template-columns:1fr auto;align-items:start;padding-top:5px;padding-bottom:5px">'
                 f'<span><div class="st">{title}</div><div class="m">{split}</div><div class="m s" style="font-size:10px">{why}</div></span>'
                 f'<span style="padding-top:2px">{action}</span></div>')
    head = (f'<div class="ln" style="gap:8px;margin-bottom:4px">{icon(icon_stem, 0, 22, True)}'
            f'<span style="font-family:var(--font-display);font-size:var(--fs-heading)">{spec}</span><span class="m">{blurb}</span></div>')
    return head + f'<div class="rows">{rows}</div>'


def board_builds():
    bm = build_block("ability_druid_ferociousbite", "Beast Mastery", "",
                     [("Level 60 build", "Beast Mastery 31 / Marksmanship 16 / Survival 4", "Efficiency, Improved Tracking", ""),
                      ("Raid build", "Beast Mastery 31 / Marksmanship 20", "Drops Improved Tracking for Mortal Shots and Improved Stings", "following")])
    mm = build_block("ability_marksmanship", "Marksmanship", "",
                     [("Level 60 build", "Marksmanship 31 / Beast Mastery 15 / Survival 5", "Rapid Recuperation", ""),
                      ("Raid build", "Marksmanship 33 / Survival 13 / Beast Mastery 5", "Lone Wolf, full Barrage", "")])
    sv = build_block("ability_hunter_swiftstrike", "Survival", "",
                     [("Level 60 and raid build", "Survival 33 / Marksmanship 13 / Beast Mastery 5", "Lone Wolf, Predator's Edge and Lightning Reflexes", "")])
    left = plate("", bm, lead=True) + plate("", mm) + plate("", sv)
    right = (plate("From the site", '<div class="input xs ph">Paste a build code</div>')
             + plate("To the site", '<p class="m" style="margin-bottom:6px">Talents, gear and professions in one code for the planner\'s Import from addon box.</p>'
                     '<div class="input box" style="color:var(--ink-1)">FS1:70938:hunter:60:Velisandre:Thornwake Company:Forever:1,2:<span class="caret-i"></span></div>'
                     '<div class="m" style="margin-top:6px">14 items · 2 professions</div>'
                     '<div class="m">Site has your save from 1 h 35 min ago</div>'))
    w = window("Builds", "<b>Hunter</b> · level 60", left, right, foot_right="")
    page("03-builds", "Window, Builds tab",
         "BuildDialog.lua, BuildsPane.lua, BuildsWindow.lua. Follow is a row action, so it is the secondary bronze; the tab has no primary. The followed build is "
         "the player's own, so it takes the web's own-row oxblood tint and edge, not a new selected colour. The paste and copy "
         "boxes are the ledger's inset field.", w)


# ---- 04 Rotation ----------------------------------------------------------------------------------
def board_rotation():
    prio = [("ability_hunter_snipershot", "Hunter's Mark", "When Hunter's Mark is not on the target"),
            ("ability_druid_ferociousbite", "Bestial Wrath", "On cooldown, with Rapid Fire and trinkets"),
            ("ability_hunter_runningshot", "Rapid Fire", "As Auto Shot fires, with Multi-Shot nearly ready"),
            ("inv_spear_07", "Aimed Shot", "On cooldown, between Auto Shots"),
            ("ability_upgrademoonglaive", "Multi-Shot", "On cooldown, above 25% mana"),
            ("ability_hunter_quickshot", "Serpent Sting", "When Serpent Sting has under 1.5 s left"),
            ("ability_impalingbolt", "Arcane Shot", "When Multi-Shot is 1.5 s or more from ready")]
    rows = "".join(f'<div class="r tall" style="grid-template-columns:20px 30px 1fr">'
                   f'<span class="badge-n">{i}</span>{icon(s, 0, 26, True)}<span><div class="st">{n}</div>'
                   f'<div class="m" style="font-size:10px">{c}</div></span></div>' for i, (s, n, c) in enumerate(prio, 1))
    stepper = (f'<span class="ln" style="gap:6px">{btn("&lsaquo;", "secondary", "xxs")}<span class="st">Level 60</span>'
               f'{btn("&rsaquo;", "secondary", "xxs", "is-disabled")}</span>')
    left = plate("Priority", f'<div class="rows">{rows}</div>', stepper, lead=True)
    w_rows = [("Hit rating", "1.41", "0.84"), ("Agility", "1.00", "0.60"), ("Crit rating", "0.99", "0.59"),
              ("Intellect", "0.47", "0.28"), ("Ranged attack power", "0.28", "0.17")]
    left += plate("Stat weights", grid_rows("1fr 48px 78px", [(a, f'<span class="num" style="display:block">{b}</span>',
                                                               f'<span class="num m" style="display:block">{c}</span>') for a, b, c in w_rows],
                                            ["Stat", '<span class="num" style="display:block">Weight</span>', '<span class="num" style="display:block">DPS per point</span>']),
                  "Beast Mastery, raid")
    played = [("Garr", "74%", "Downtime 31 s"), ("Magmadar", "78%", "Downtime 24 s"), ("Sulfuron Harbinger", "80%", "Downtime 15 s"),
              ("Lucifron", "82%", "Downtime 18 s"), ("Baron Geddon", "88%", "Dead early 42 s"), ("Gehennas", "91%", "Low output"),
              ("Shazzrah", "93%", "Downtime 4 s"), ("Golemagg", "95%", "Standing in fire")]
    right = plate("How you played it", grid_rows("1fr 56px 1fr", [(b, f'<span class="num" style="display:block">{p}</span>', f'<span class="m">{l}</span>') for b, p, l in played]
                                                 + [('<span class="m">8 bosses</span>', '<span class="num st" style="display:block">85%</span>', "")],
                                                 ["Boss", '<span class="num" style="display:block">Followed</span>', "Biggest loss"]), "Tue 15 Dec")
    right += plate("Lost across the night", grid_rows("1fr auto", [("Downtime", '<span class="down num">92 s</span>'),
                                                                   ("Dead early", '<span class="down num">42 s</span>')])
                   + f'<div style="margin-top:8px">{link("See parses and deaths")}</div>', extra="grow")
    w = window("Rotation", "<b>Beast Mastery raid</b> · followed 85%", left, right, dots=("Gear", "Guild"))
    page("04-rotation", "Window, Rotation tab",
         "RotationTab.lua. The priority numbers are a real order, drawn as the bronze emblem. The level stepper uses the "
         "secondary bronze button at 20 px; the one at the end of its range is the ledger's disabled metal.", w)


# ---- 05 Guild ------------------------------------------------------------------------------------
def board_guild():
    answers = ('<span class="seg xs"><span class="opt is-on">Going</span><span class="opt">Late</span><span class="opt">Bench</span>'
               '<span class="opt">Maybe</span><span class="opt">Can\'t</span></span>')
    tonight = (f'<div class="ln" style="gap:8px;margin-bottom:6px">{icon("inv_misc_head_dragon_black", 0, 34)}'
               '<span><div class="lg" style="font-family:var(--font-display);font-weight:400">Onyxia\'s Lair</div>'
               '<div class="m">Wed 16 Dec, 20:00 · in 3 h 12 min</div></span></div>'
               '<div class="ln" style="margin-bottom:6px"><span>Your sign-up:</span><span class="up">Going</span><span class="m">as DPS, sent Tue 19:04</span></div>'
               f'{answers}'
               '<div style="margin-top:8px"><span>Your job:</span> <span class="gold">Phase 2 ranged, west side</span></div>'
               '<div class="m">Fire on the whelps from the west wall when she lifts off. With <span class="cm">Mirelle</span>.</div>')
    prep = grid_rows("110px 1fr", [
        ('<span class="m">Attunement</span>', f'<span class="ln">{icon("inv_jewelry_talisman_11", 3, 16)}<span class="qr">Drakefire Amulet</span><span class="up">worn</span></span>'),
        ('<span class="m">Fire resistance</span>', "42"),
        ('<span class="m">In your bags</span>', "Flask 2 · Food 20"),
        ('<span class="m">Missing</span>', '<span class="down">Greater Fire Protection Potion</span>')])
    signups = ('<div><span class="up">11 Going</span> · <span class="gold">1 Late</span> · 2 Bench · <span class="down">1 Can\'t</span> · <span class="m">16 not signed up</span></div>'
               '<div class="m">Tanks 2 of 4 · Healers 4 of 10</div><div class="m">Melee 2 of 12 · <span class="down">Ranged 4 of 14</span></div>')
    left = plate("Tonight", tonight, lead=True) + plate("Your prep", prep) + plate("Sign-ups", signups, "12 of 40 coming")
    nxt = grid_rows("108px 1fr auto", [("Wed 16 Dec 20:00", "Onyxia's Lair", '<span class="up">Going</span>'),
                                       ('<span class="m">Sun 20 Dec 19:30</span>', "Molten Core", '<span class="warn">Not signed up</span>'),
                                       ('<span class="m">Tue 22 Dec 19:30</span>', "Molten Core", '<span class="warn">Not signed up</span>')])
    roster = [("1", "hunter", "Brannoc", "cw", "warrior", "w", "1612", "qe", "100%"),
              ("2", "shaman", "Ysolde", "cs", "shaman", "sh", "1490", "qr", "96%"),
              ("3", "warrior", "Torvald", "cw", "warrior", "w", "1421", "qr", "94%"),
              ("4", "rogue", "Kethra", "cr", "rogue", "ro", "1377", "qr", "92%"),
              ("5", "mage", "Mirelle", "cm", "mage", "ma", "1302", "qr", "90%"),
              ("9", "hunter", "Velisandre", "ch", "hunter", "h", "1184", "qr", "88%")]
    rr = []
    for n, _, name, cc, cslug, ring, sc, q, att in roster:
        row = (f'<span class="m num" style="display:block">{n}</span>', f'<span class="ln">{crest(cslug, 18, ring)}<span class="{cc}">{name}</span></span>',
               f'<span class="num {q}" style="display:block">{sc}</span>', f'<span class="num" style="display:block">{att}</span>')
        rr.append((row, "is-own") if name == "Velisandre" else row)
    guild = ('<div class="m" style="margin-bottom:4px">3rd of all guilds · 3 raid nights in 90 days</div>'
             + grid_rows("14px 1fr 44px 40px", rr, ['<span class="num" style="display:block">#</span>', "Raider",
                                                    '<span class="num" style="display:block">Score</span>', '<span class="num" style="display:block">Att.</span>']))
    sent = (f'<div class="ln" style="gap:8px;align-items:flex-start">{icon("ability_druid_ferociousbite", 0, 26, True)}<span>'
            '<div>Beast Mastery raid build</div><div class="m">from <span class="cw">Brannoc</span>, Tue · you follow it</div></span></div>')
    right = plate("Next raids", nxt) + plate("Thornwake Company", guild, "you are 9th of 15 raiders") + plate("Officers sent", sent)
    w = window("Guild", "<b>Thornwake Company</b> · Officer", left, right, dots=())
    page("05-guild", "Window, Guild tab",
         "GuildHubTab.lua, GuildRaid.lua. The sign-up answers are the ledger Segmented control (the web's faction toggle), "
         "Going raised. Your own roster line takes the own-row oxblood, as on the web tier list. Crests are the ringed HD "
         "crests, rings in the class colour.", w)


# ---- 06 Officer ----------------------------------------------------------------------------------
ROSTER = [("Brannoc", "cw", "warrior", "w", "1612", "qe", "100%", "In", "Best", "0", "66", True),
          ("Ysolde", "cs", "shaman", "sh", "1490", "qr", "96%", "In", "Best", "0", "64", True),
          ("Torvald", "cw", "warrior", "w", "1421", "qr", "94%", "In", "21.4", "0", "63", True),
          ("Kethra", "cr", "rogue", "ro", "1377", "qr", "92%", "In", "14.0", "1", "62", True),
          ("Mirelle", "cm", "mage", "ma", "1302", "qr", "90%", "In", "9.8", "0", "62", True),
          ("Nessaly", "cm", "mage", "ma", "1268", "qr", "88%", "In", "–", "–", "61", False),
          ("Velisandre", "ch", "hunter", "h", "1184", "qr", "88%", "In", "38.9", "1", "61", True),
          ("Tamsin", "cp", "paladin", "p", "1142", "qr", "86%", "In", "Best", "0", "61", True),
          ("Holbrand", "cp", "paladin", "p", "1105", "qr", "76%", "In", "Best", "0", "62", True),
          ("Orwen", "cpr", "priest", "pr", "1050", "qr", "82%", "In", "–", "–", "60", False),
          ("Saffa", "cd", "druid", "dr", "998", "qu", "70%", "In", "Best", "2", "58", True),
          ("Dravik", "cwl", "warlock", "wl", "1254", "qr", "84%", "Late", "18.6", "0", "61", True),
          ("Ilvar", "ch", "hunter", "h", "1033", "qr", "80%", "Bench", "42.6", "0", "59", True),
          ("Quenna", "cpr", "priest", "pr", "861", "qu", "52%", "Bench", "–", "–", "55", False),
          ("Garrow", "ch", "hunter", "h", "1188", "qr", "90%", "Can't", "12.5", "0", "62", True),
          ("Pell", "cwl", "warlock", "wl", "920", "qu", "61%", "Not signed", "–", "–", "57", False)]


def roster_rows():
    rows = []
    for name, cc, cslug, ring, sc, q, att, su, gap, ench, ilvl, live in ROSTER:
        sucls = {"In": "up", "Late": "gold", "Can't": "down", "Not signed": "m"}.get(su, "")
        dot = '<i class="live"></i>' if live else '<i class="live off"></i>'
        row = (f'<span class="ln" style="gap:5px">{crest(cslug, 16, ring)}<span class="{cc}">{name}</span>{dot}</span>',
               f'<span class="num {q}" style="display:block">{sc}</span>', f'<span class="num" style="display:block">{att}</span>',
               f'<span class="{sucls}">{"Going" if su == "In" else su}</span>', f'<span class="num m" style="display:block">{gap}</span>',
               f'<span class="num {"down" if ench not in ("0", "–") else "m"}" style="display:block">{ench}</span>',
               f'<span class="num" style="display:block">{ilvl}</span>')
        rows.append((row, "is-own") if name == "Velisandre" else row)
    rows[3] = (rows[3], "is-hover")
    head = ["Raider", '<span class="num" style="display:block">Score</span>', '<span class="num" style="display:block">Att.</span>',
            "Sign-up", '<span class="num" style="display:block">Gap</span>', '<span class="num" style="display:block">Ench.</span>',
            '<span class="num" style="display:block">iLvl</span>']
    return grid_rows("1fr 38px 38px 66px 34px 34px 28px", rows, head, cls="roomy")


def board_officer():
    roster = tray("Roster", "by sign-up, then Score", btn("Remind 16 in chat", "secondary", "xxs"),
                  roster_rows() + '<div class="m" style="margin-top:6px">16 of 31 shown · '
                  f'{link("Show all", False)} · {link("Not signed up (16)", False)} · {link("Raiders online (24)", False)}</div>'
                  '<div class="m s" style="margin-top:3px;font-size:10px"><i class="live"></i> addon live <i class="live off" style="margin-left:8px"></i> heard earlier · Gap in DPS</div>',
                  extra="grow")
    ready = grid_rows("86px 54px 1fr", [
        ('<span class="m">Addon live</span>', '<span class="num" style="display:block">10 of 12</span>', '<span><span class="cpr">Orwen</span>, <span class="cm">Nessaly</span> without</span>'),
        ('<span class="m">Old addon</span>', '<span class="num down" style="display:block">1</span>', '<span class="cp">Tamsin</span>'),
        ('<span class="m">Raid build</span>', '<span class="num" style="display:block">9 of 10</span>', '<span><span class="cwl">Dravik</span> off</span>'),
        ('<span class="m">Enchants</span>', '<span class="num down" style="display:block">4</span>', '<span><span class="cr">Kethra</span>, <span class="ch">Velisandre</span> +1</span>'),
        ('<span class="m">No flask</span>', '<span class="num down" style="display:block">2</span>', '<span><span class="cwl">Dravik</span>, <span class="cd">Saffa</span></span>'),
        ('<span class="m">No fire prot.</span>', '<span class="num down" style="display:block">3</span>', '<span><span class="cwl">Dravik</span>, <span class="ch">Velisandre</span> +1</span>'),
        ('<span class="m">Not covered</span>', '<span class="num down" style="display:block">1</span>', "Faerie Fire"),
        ('<span class="m">Ready check</span>', '<span class="num down" style="display:block">2</span>', '<span><span class="cr">Kethra</span>, <span class="cd">Saffa</span></span>')])
    signups = ('<div><span class="up">11 Going</span> · <span class="gold">1 Late</span> · 2 Bench · <span class="down">1 Can\'t</span></div>'
               '<div class="m">Tanks 2 of 4 · Healers 4 of 10</div><div class="m">Melee 2 of 12 · <span class="down">Ranged 4 of 14</span></div>'
               '<div class="ln" style="margin-top:6px"><span class="m">3 approvals on the site</span></div>')
    push = (f'<div class="ln" style="gap:8px">{icon("ability_druid_ferociousbite", 0, 26, True)}<span style="flex:1"><div>Beast Mastery raid build</div>'
            f'<div class="m">sent Tue · 9 follow it</div></span>{btn("Send to guild", "primary")}</div>')
    loot = '<p class="m">Tue: 7 items, 6 to the biggest gain.</p>'
    right = (plate("Tonight's readiness", ready, "Onyxia's Lair · 20:00") + plate("Sign-ups", signups, "12 of 40 coming")
             + plate("Push a build", push) + plate("Master loot", loot))
    w = window("Officer", "<b>Thornwake Company</b> · Officer", roster, right, foot_right="",
               body_cls="officer")
    page("06-officer", "Window, Officer tab",
         "OfficerTab.lua, ReadyCheck.lua. The roster is the web's RankTable: a tray plate with its PlateBand (title, sort, the one "
         "action), column heads, hairline rows, the raised hover (Kethra) and your own row in oxblood. Send to guild is the one "
         "primary on the tab.", w)


def board_officer_loot():
    head = ['Raider', '<span class="num" style="display:block">DPS</span>', 'Wears', '<span class="num" style="display:block">Won</span>',
            '<span class="num" style="display:block">Att.</span>', '']
    rows = [(f'<span class="ln" style="gap:5px">{crest("hunter", 16, "h")}<span class="ch">Ilvar</span><i class="live"></i></span>',
             '<span class="num up" style="display:block">+26.0</span>', f'<span class="ln" style="gap:4px">{icon("inv_weapon_bow_10", 3, 16)}<span class="qr">Blackcrow</span></span>',
             '<span class="num" style="display:block">1</span>', '<span class="num" style="display:block">80%</span>', btn("Give to Ilvar?", "primary", "xxs", "is-hover")),
            (f'<span class="ln" style="gap:5px">{crest("hunter", 16, "h")}<span class="ch">Velisandre</span><i class="live"></i></span>',
             '<span class="num up" style="display:block">+21.1</span>', f'<span class="ln" style="gap:4px;min-width:0;flex-wrap:nowrap">{icon("inv_weapon_bow_11", 3, 16)}<span class="qr" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Eaglehorn Long Bow</span></span>',
             '<span class="num" style="display:block">0</span>', '<span class="num" style="display:block">88%</span>', btn("Give", "secondary", "xxs"))]
    rows[1] = (rows[1], "is-own")
    session = (f'<div class="ln" style="gap:8px;margin-bottom:6px">{icon("inv_weapon_bow_10", 4, 34)}<span>'
               '<div class="qe lg" style="font-weight:600">Striker\'s Mark</div><div class="m">Ranged · Magmadar</div></span></div>'
               + grid_rows("1.25fr 40px 1.3fr 22px 32px auto", rows, head)
               + '<div class="m" style="margin-top:6px"><span class="cw">Torvald</span>, <span class="cr">Kethra</span> no gain · <span class="cpr">Orwen</span> no addon</div>')
    left = plate("Master loot", session, f'{link("Roster", False)} · item 2 of 3', lead=True)
    items = "".join(f'<div class="r tall" style="grid-template-columns:28px 1fr">{icon(s, q, 24)}<span><div class="{QCLS[q]}">{n}</div><div class="m">{w}</div></span></div>'
                    for s, q, n, w in [("inv_pants_mail_15", 4, "Giantstalker's Leggings", 'to <span class="ch">Ilvar</span> <span class="up">+14.8 DPS</span>'),
                                       ("inv_weapon_bow_10", 4, "Striker's Mark", '<span class="gold">Open</span>'),
                                       ("inv_gauntlets_06", 4, "Aged Core Leather Gloves", '<span class="m">Waiting</span>')])
    right = plate("Magmadar", f'<div class="rows">{items}</div>', "3 items", extra="grow")
    w = window("Officer", "<b>Thornwake Company</b> · Master looter", left, right, foot_left="",
               foot_right="4 of 5 answered")
    page("06b-officer-loot", "Window, Officer tab, master loot",
         "OfficerLoot.lua, LootCouncil.lua. Give arms on the first click and hands the item out on the second: the armed row's "
         "button is the primary enamel naming the raider; the others stay secondary bronze.", w)


if __name__ == "__main__":
    write_glyph_css()
    board_me()
    board_setup()
    board_gear()
    board_builds()
    board_rotation()
    board_guild()
    board_officer()
    board_officer_loot()
