"""The review build (owner 2026-12-08): only the states under review, no dead code or assets.

build.py writes this by default; `python3 build.py <captures> --all` still writes every direction
(A to G, the logo sheet, the drawn and full-strength art) for the history. Here: the switcher for the
seven kept states, a CSS pruner that drops the rules only dropped states use, and the list of
generated assets the kept states never load.
"""
import html
import json
import re
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class State:
    key: str
    label: str
    note: str
    root: dict[str, str]  # attributes on <html> (the desk page states)
    stage: str | None = None  # an overlay of iframes: "bis-f", "phone-f", ...
    toggle: bool = False  # a modifier on every view (its root attributes), not a view


ROOT_F = {"dir": "e", "f": "", "lit": ""}  # F-lit, the chosen design (owner 2026-12-08)
STATES = (
    State("f-lit", "F-lit", "F-lit: parchment nav and top bar on a near-black desk under a warm lamp from the top-left; "
          "top-lit leather panels with a gilt hairline and a tight shadow; silk bookmark ribbons on the nav and your row.", ROOT_F),
    State("f-lit-bis", "F-lit on BiS", "F-lit on Best in slot: the same system, the paperdoll warmed with slot glyphs.", ROOT_F, "bis-f"),
    State("f-lit-phone", "F-lit phone", "F-lit at 390 wide: menu closed, then open.", ROOT_F, "phone-f"),
    State("home-in", "Home (signed in)", "Home, signed in: your spec's hero card on the painted plate with your BiS gap and the top "
          "three upgrades, then This week (tier moves and new BiS since the build went live) and the tier list's top five.",
          {**ROOT_F, "home": "in"}),
    State("home-out", "Home (signed out)", "Home, signed out: the plate as a compact band, a class and spec picker that links to "
          "BiS, then the tier list's top five.", {**ROOT_F, "home": "out"}),
    State("boosts", "Boosts", "Boosts: the gilt seals in guild rows and at 20, 32 and 64 px (24 px and below use the simplified "
          "seal with a gilt rim, 32 px and below share one seal size), the ungilt seals underneath.", ROOT_F, "sheet-boosts"),
    State("boost-b", "Boost B", "Boost B on: a dark leather ribbon with a gilt edge, the seal pressed over its left end.",
          {"boost": "b"}, toggle=True),
    State("you-ribbon", "Row ribbon", "Row ribbon on: your row's silk ribbon out on the desk (the default is a 3 px oxblood edge).",
          {"you": "ribbon"}, toggle=True),
)
ATTRS = {"f": 'data-dir="e" data-f="" data-lit=""'}


BOOST_LEVELS = ((1, "I", "Ashen Vow", "3 boosts", "2 more for level II"),
                (2, "II", "Culture", "6 boosts", "4 more for level III"),
                (3, "III", "Old Gods Raid Club", "14 boosts", "Top level"))
BOOST_STRIP_PX = (20, 32, 64)
ROW_BADGE_PX = 24
TINY_MAX_PX = 24  # at and below: the simplified master (bigger numeral, gilt rim)
SMALL_MAX_PX = 32  # at and below: equal seal bodies; above: the growing scale
UNGILT = "art/boost/ungilt/"  # the pre-gilt seals, kept for comparison (copied from ungilt/ here)
BUTTON_B_PX = 40


def boost_rel(level: int, px: int) -> str:
    """The 2x file for a gilt seal shown at px: tiny, small or the growing scale."""
    if px <= TINY_MAX_PX:
        return f"art/boost/small/boost-{level}-tiny-{px * 2}.webp"
    if px <= SMALL_MAX_PX or px == BUTTON_B_PX:
        return f"art/boost/small/boost-{level}-small-{px * 2}.webp"
    return f"art/boost/boost-{level}-{px * 2}.webp"


def ungilt_rel(level: int, px: int) -> str:
    return f"{UNGILT}boost-{level}-{px * 2}.webp"


def boost_assets() -> set[str]:
    sizes = (ROW_BADGE_PX, *BOOST_STRIP_PX)
    return {rel(level, px) for rel in (boost_rel, ungilt_rel) for level, *_ in BOOST_LEVELS for px in sizes} | {
        boost_rel(2, BUTTON_B_PX)
    }


def small_seals(doc: str) -> str:
    """The site's own seals: the top-bar Boost (30 px, 64 file) takes the small set, the nav card (24 px,
    48 file) the tiny master."""
    doc = re.sub(r"art/boost/boost-(\d)-64\.webp", r"art/boost/small/boost-\1-small-64.webp", doc)
    return re.sub(r"art/boost/boost-(\d)-48\.webp", r"art/boost/small/boost-\1-tiny-48.webp", doc)


def seal_rows(rel) -> str:
    return "".join(
        f'<li><img src="assets/{rel(level, ROW_BADGE_PX)}" width="{ROW_BADGE_PX}" height="{ROW_BADGE_PX}" alt="Level {roman}">'
        f'<b>{name}</b><span>Level {roman}</span><span>{count}</span><span>{nxt}</span></li>'
        for level, roman, name, count, nxt in BOOST_LEVELS
    )


def seal_strip(rel) -> str:
    return "".join(
        f'<figure><img src="assets/{rel(level, px)}" width="{px}" height="{px}" alt=""><figcaption>{roman}, {px}</figcaption></figure>'
        for px in BOOST_STRIP_PX
        for level, roman, *_ in BOOST_LEVELS
    )


def boosts_sheet(key: str) -> str:
    return (
        f'<div class="mock-phone mock-boosts" hidden data-mock-phone="{key}"><div class="mock-boosts-sheet">'
        f'<h2>Supported guilds</h2><ul class="mb-rows" data-testid="mb-gilt-rows">{seal_rows(boost_rel)}</ul>'
        f'<h2>Seals at 20, 32 and 64 px</h2><div class="mb-strip" data-testid="mb-gilt-strip">{seal_strip(boost_rel)}</div>'
        f'<h2 class="mb-before">Before: the ungilt seals</h2><ul class="mb-rows" data-testid="mb-old-rows">{seal_rows(ungilt_rel)}</ul>'
        f'<div class="mb-strip" data-testid="mb-old-strip">{seal_strip(ungilt_rel)}</div></div></div>'
    )


BOOSTS_CSS = """
.mock-boosts { background: var(--d-leather); background-attachment: fixed; }
.mock-boosts-sheet { width: 760px; display: grid; gap: 14px; color: #e3dfd9; font: 14px/1.4 var(--font-body); }
.mock-boosts-sheet h2 { margin: 6px 0 0; font: 400 22px var(--font-title); color: #f3eee2; }
.mock-boosts-sheet h2.mb-before { margin-top: 22px; padding-top: 18px; border-top: 1px solid rgb(214 186 140 / .2); font-size: 18px; color: #b5ab9e; }
.mb-rows { margin: 0; padding: 0; list-style: none; border: 1px solid #0b0603; border-radius: 9px; background: var(--f-panel, #2b1d13);
  box-shadow: inset 0 1px 0 rgb(255 226 180 / .13), 0 10px 26px rgb(0 0 0 / .42); }
.mb-rows li { display: grid; grid-template-columns: 24px 1fr 90px 90px 170px; gap: 14px; align-items: center; padding: 12px 18px;
  border-top: 1px solid rgb(214 186 140 / .12); }
.mb-rows li:first-child { border-top: 0; }
.mb-rows b { font-weight: 700; color: var(--color-guild, #e9d8b0); }
.mb-rows span { color: #b5ab9e; }
.mb-strip { display: grid; grid-template-columns: repeat(9, auto); gap: 18px; align-items: end; justify-content: start; }
.mb-strip figure { margin: 0; display: grid; justify-items: center; gap: 6px; }
.mb-strip figcaption { font-size: 12px; color: #b5ab9e; }
"""


def stage_markup(state: State, docs: dict[str, str]) -> str:
    """One overlay per stage (views that share a stage, such as F and F-lit on BiS, share its iframe)."""
    kind, variant = state.stage.split("-")
    if kind == "sheet":
        return boosts_sheet(state.stage)
    if kind == "bis":
        return (
            f'<div class="mock-phone mock-full" hidden data-mock-phone="{state.stage}">'
            f'<iframe title="{state.label}" srcdoc="{html.escape(docs[f"bis-{variant}"], quote=True)}"></iframe></div>'
        )
    frames = "".join(
        f'<iframe title="{state.label}, 390 wide, menu {kind_}" data-frame="{kind_}" '
        f'srcdoc="{html.escape(docs[f"phone-{variant}-{kind_}"], quote=True)}"></iframe>'
        for kind_ in ("closed", "open")
    )
    return f'<div class="mock-phone" hidden data-mock-phone="{state.stage}">{frames}</div>'


SCRIPT = """<script>
(() => {
  const STATES = __STATES__;
  const keys = Object.keys(STATES);
  const views = keys.filter((k) => !STATES[k].toggle);
  const root = document.documentElement;
  const note = document.querySelector('[data-note]');
  const ROOT_ATTRS = ['dir', 'f', 'home', 'lit'];
  let view = views[0];
  const toggles = keys.filter((k) => STATES[k].toggle);
  const on = new Set();
  // Toggles (Boost B, Row ribbon) are modifiers on every view; the BiS and phone pages ride in iframes, so
  // they follow them too.
  const applyToggles = (html) => toggles.forEach((k) => Object.entries(STATES[k].root).forEach(([a, v]) => {
    if (on.has(k)) html.dataset[a] = v; else delete html.dataset[a];
  }));
  // F-lit and F-paper ride into the BiS page too.
  const applyLit = (html, state) => { if ('lit' in state.root) html.dataset.lit = state.root.lit; else delete html.dataset.lit; };
  // The silk ribbons: the nav ribbon's tail runs past the torn edge, so measure where the tear crosses
  // the active door (the paper's clip-path polygon); the row ribbon needs its row's inset in the panel.
  const tearAt = (doc, y) => {
    const fringe = doc.querySelector('.lpaper-fringe');
    if (!fringe) return null;
    const poly = doc.defaultView.getComputedStyle(fringe).clipPath;
    const pts = [...poly.matchAll(/(-?[\\d.]+)(?:px)? (-?[\\d.]+)(?:px)?/g)].map((m) => [Number(m[1]), Number(m[2])]);
    let x = null;
    pts.forEach(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      if (y1 === y2 || (y1 - y) * (y2 - y) > 0) return;
      const cx = x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
      if (cx < 600 && (x === null || cx > x)) x = cx;
    });
    return x;
  };
  const placeRibbons = (doc) => {
    const door = doc.querySelector('.side .door[aria-current]');
    if (door && doc.defaultView.innerWidth >= 1024) {
      const r = door.getBoundingClientRect();
      const x = tearAt(doc, r.top + r.height / 2);
      if (x !== null) { door.style.setProperty('--tear', `${x - r.left}px`); door.dataset.tail = ''; }
    }
    doc.querySelectorAll('.ui-rank-row[aria-current=true]').forEach((row) => {
      const panel = row.closest('.ui-surface');
      if (panel) row.style.setProperty('--row-out', `${row.getBoundingClientRect().left - panel.getBoundingClientRect().left}px`);
    });
  };
  // The capture is the tier list; on a Home view the Home door is the active one.
  const doors = [...document.querySelectorAll('.side .door')];
  const pageDoor = doors.find((d) => d.hasAttribute('aria-current'));
  const current = pageDoor?.getAttribute('aria-current') ?? 'page';
  const homeDoor = doors.find((d) => d.textContent.trim() === 'Home');
  const markDoor = (state) => {
    const active = 'home' in state.root ? homeDoor : pageDoor;
    doors.forEach((d) => { d.removeAttribute('aria-current'); delete d.dataset.tail; d.style.removeProperty('--tear'); });
    active?.setAttribute('aria-current', current);
  };
  const render = () => {
    const state = STATES[view];
    ROOT_ATTRS.forEach((a) => (a in state.root ? (root.dataset[a] = state.root[a]) : delete root.dataset[a]));
    applyToggles(root);
    markDoor(state);
    placeRibbons(document);
    document.querySelectorAll('[data-mock-phone]').forEach((s) => (s.hidden = s.dataset.mockPhone !== state.stage));
    document.querySelectorAll('[data-mock-phone] iframe').forEach((f) => {
      const html = f.contentDocument?.documentElement;
      if (!html) return;
      applyToggles(html);
      applyLit(html, state);
      if (!f.closest('[hidden]')) placeRibbons(f.contentDocument);
    });
    note.textContent = [state.note, ...toggles.filter((k) => on.has(k)).map((k) => STATES[k].note)].join(' ');
    document.querySelectorAll('[data-set]').forEach((b) => {
      const pressed = STATES[b.dataset.set].toggle ? on.has(b.dataset.set) : b.dataset.set === view;
      b.setAttribute('aria-pressed', String(pressed));
    });
    history.replaceState(null, '', '#' + [view, ...toggles.filter((k) => on.has(k))].join('+'));
  };
  const set = (key) => {
    if (STATES[key]?.toggle) { if (on.has(key)) on.delete(key); else on.add(key); }
    else if (key in STATES) view = key;
    render();
  };
  const fromHash = () => {
    const [v, ...mods] = location.hash.slice(1).split('+');
    view = views.includes(v) ? v : views[0];
    on.clear();
    mods.map((m) => (m === 'b' ? 'boost-b' : m)).filter((m) => toggles.includes(m)).forEach((m) => on.add(m));
    render();
  };
  document.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => set(b.dataset.set)));
  document.querySelectorAll('[data-mock-phone] iframe').forEach((f) => f.addEventListener('load', render));
  addEventListener('keydown', (e) => {
    const i = e.key === '0' ? 9 : Number(e.key) - 1;
    if (Number.isInteger(i) && i >= 0 && i < keys.length && !e.metaKey && !e.ctrlKey) set(keys[i]);
  });
  addEventListener('hashchange', fromHash);
  fromHash();
})();
</script>"""


def review_tail(docs: dict[str, str]) -> str:
    first = {s.stage: s for s in reversed(STATES) if s.stage}
    stages = "".join(stage_markup(s, docs) for s in first.values())
    buttons = "".join(f'<button type="button" data-set="{s.key}">{s.label}</button>' for s in STATES)
    keys = " ".join(str((i + 1) % 10) for i in range(len(STATES)))
    states = json.dumps({s.key: {"note": s.note, "root": s.root, "toggle": s.toggle, "stage": s.stage} for s in STATES})
    return (
        stages
        + '<div class="mock-switch" role="group" aria-label="States under review">'
        + f'<div class="mock-switch-row">{buttons}</div>'
        + '<div class="mock-switch-note" data-note></div>'
        + f"<div><kbd>{keys}</kbd> {', '.join(s.label for s in STATES)}</div></div>"
        + SCRIPT.replace("__STATES__", states)
    )


# Selectors only dropped states match (a positive match, not a :not() guard).
DEAD = re.compile(
    r"html\[data-dir=[abcd]\]"
    r"|html:is\(\[data-dir=a\], \[data-dir=b\]\)"
    r"|(?<!:not\()\[data-(?:art|doll|logo|blend)="
    r"|\[data-frame=f2\]"
    r'|html\[data-f\]\[data-g\]|html\[data-g="2"\]'
    r"|\.mock-(?:icons|logo)|\.g(?:shade|tool)\b"
    r'|\[data-lit="paper"\]'  # F-paper (--all only)
)


def prune_selectors(selectors: str) -> str:
    kept = [s for s in split_top(selectors) if not DEAD.search(s)]
    return ", ".join(s.strip() for s in kept)


def split_top(selectors: str) -> list[str]:
    """Split a selector list on its top-level commas (not those inside :is()/:not())."""
    out, depth, start = [], 0, 0
    for i, ch in enumerate(selectors):
        depth += ch == "("
        depth -= ch == ")"
        if ch == "," and depth == 0:
            out.append(selectors[start:i])
            start = i + 1
    out.append(selectors[start:])
    return out


def prune_css(css: str) -> str:
    """Drop the rules (and selector-list members) that only dropped states use."""
    return re.sub(r"\[data-dir=[abcd]\], ", "", prune_rules(css))


def prune_rules(css: str) -> str:
    out, i = [], 0
    while i < len(css):
        brace = css.find("{", i)
        if brace < 0:
            out.append(css[i:])
            break
        head = css[i:brace]
        end, depth = brace, 0
        for j in range(brace, len(css)):
            depth += css[j] == "{"
            depth -= css[j] == "}"
            if depth == 0:
                end = j
                break
        body = css[brace + 1 : end]
        lead = head[: len(head) - len(head.lstrip())]
        name = head.strip()
        if name.startswith("@"):
            inner = prune_rules(body) if "{" in body else body
            if inner.strip():
                out.append(f"{lead}{name} {{{inner}}}")
        else:
            sel = prune_selectors(re.sub(r"/\*.*?\*/", "", name, flags=re.S))
            if sel and not loads_unused(body):
                out.append(f"{lead}{sel} {{{body}}}")
        i = end + 1
    return "".join(out)


# Generated files the kept states never load (inputs to other files, or for dropped states only).
UNUSED_ASSETS = (
    "art/paperdoll-frame@1x-warm.webp", "art/paperdoll-frame@2x-warm.webp",
    "art/seal-128.webp", "art/seal-128-b.webp", "art/seal-128-c.webp", "art/seal-128-d.webp",
    "real/paper-plus.webp", "real/desk-plus.webp", "real/panel-plus.webp", "real/seal-flat.webp",
)


def loads_unused(body: str) -> bool:
    """A rule that loads an asset the kept states never show (superseded by a later rule)."""
    return any(f"/{rel}" in body for rel in UNUSED_ASSETS)


G_LAYERS = '<div class="gshade" aria-hidden="true"><i></i></div><div class="gtool" aria-hidden="true"></div>'


def strip_dropped_markup(doc: str) -> str:
    """The cover-shadow and tooling layers only G draws."""
    return doc.replace(G_LAYERS, "")


def remove_unused(asset_root: Path) -> None:
    for rel in UNUSED_ASSETS:
        (asset_root / rel).unlink(missing_ok=True)
