# Dark ledger: the components behind the reference

Reference: `design/mocks/web/dark-ledger/reference-tiers-2576.png` (owner's Nano Banana render of /tiers, 2026-12-08).
Goal: build the reference exactly on /tiers, and build it from shared pieces so every other surface inherits it.

The reference is made of three layers. Materials are tokens and texture assets. Primitives are the reusable components. Patterns are primitives composed for one job. A page only ever composes patterns and primitives; no page paints its own surface.

## Layer 0: materials (tokens.json plus assets)

| Material | Where it shows | Token or asset | Status |
|---|---|---|---|
| Chrome leather | top bar, side nav | `--surface-chrome` #241a12 plus the leather tile at low strength | tile exists; colour new |
| Canvas | behind everything | `--surface-canvas` #16110d | new value |
| Panel leather | hero card, table tray | `--surface-panel` #241a12 with a top-centre candle glow | new value |
| Raised row / hover | rows, hover | `--surface-raised` #2f2117 | new |
| Parchment card | Boost card only | `--surface-paper` #dfd0b2, ink #1f140a | exists, narrowed use |
| Gilt | corner brackets, rims, rules | `--metal-gilt` #d8b25a, `--rule-gilt` rgba(216,178,90,.32) | new |
| Silver, bronze | A plate, B/C plates | `--metal-silver`, `--metal-bronze` | new |
| Oxblood enamel | primary buttons, ribbon, Boost pill, own row | gradient #b32d20 to #932217, edge #5a110a | partly exists |
| Ink on leather | text | #f2e6cf, #bdae96, #8c7961 | new values |
| Torn edge | top bar bottom plus nav right, one path | existing tear SVGs, recoloured to chrome, with contact shadow | exists, recolour |
| Gilt corner bracket | ornate panels | new asset (SVG, or 2x raster cut from the reference) | new |
| Header art | behind the page title | existing hero art does not fit (blue dusk and cloud); the band cut from the reference is about 2030x215, sharp at 1x and soft on high-density screens; or a new golden-hour band | owner decides |

Class colours stay as they are. On #241a12 shaman measures 4.50:1, warlock 5.03, druid 5.93, so the panel can't get any lighter.

## Measured from the reference (gap list, design/mocks/web/dark-ledger/gap-list.md on branch worktree-agent-a7394300f22e1cbef)

- Layout, data, fonts, icons, class colours and copy already match; the gap is material and ornament.
- Nav about 295 px wide (ours 255), top bar about 68 px (ours 56), nav items about 50 px apart (ours 42), table rows about 59 px apart (ours 50).
- Content runs wider: about 440 to 2432 px at 2576 (ours capped at about 580 to 2242).
- Hero card fill is warmer than the table tray (about #422c19).
- Tier plates are filled metal cells: antique gold S (about #9e702e), pewter A, dark bronze B, umber C, each letter on a raised emblem.
- There is no tooled line or brass pins on the nav; they are not part of the design.
- The Boost card at the bottom of the nav is new; it reuses BoostPanel's data and wording.
- The reference presses Alliance on a Horde page, an error in the image; the faction follows the character.

## Layer 1: primitives

Each line names what it replaces today.

**Shell**
1. `Chrome`: the top bar and side nav as one leather surface with one continuous torn edge and its shadow. Replaces the paper styling in `shell/TopBar.astro`, `shell/SideNav.astro` and `styles/nav.css`.
2. `NavItem` and `NavRibbon`: the oxblood ribbon with a gilt edge that reaches past the tear. Restyles the existing ribbon.
3. `NavSection`: the small-caps tracked head ("LOGS") with a hairline rule.
4. `NavBoostCard`: the parchment card with a progress track and the enamel button. Restyles `shell/NavGuild.svelte`.
5. `SearchField`: the inset dark field with a bronze rim. Lives in the top bar.
6. `BoostPill`: the gilt-rimmed oxblood pill with a seal. Restyles Boost B in `TopBarTools.svelte`.
7. `CharacterChip`: the crest, name and spec in the top bar. Restyles `nav/CharacterSelector.svelte`.

**Surfaces**

8. `Plate`, in three levels:
   - plain: the table tray, a bevelled 1px rim.
   - framed: a double rule.
   - ornate: a double rule plus gilt corner brackets. This is the hero card.

   Replaces `ui/Plate.svelte`, `ui/Frame.svelte` and `panel.css`. One component with a `level` prop, so every page picks a level and never draws its own border.
9. `PlateBand`: the strip at the top of a plate (count, since-line, action at the right). Replaces `ui/Band.svelte` inside plates.
10. `GiltCorner`: the ornament used by `Plate level="ornate"`, and later by the paperdoll frame and modals.

**Controls**

11. `Button`, in three variants:
    - `primary`: oxblood enamel with a bevel and highlight.
    - `secondary`: gilt-rimmed bronze ("Guide", "Copy CSV").
    - `quiet`: a text link.

    Replaces `ui/Button.svelte`, `ActionLink` styles and `CopyButton`'s look. Sizes are 32 and 40.
12. `Segmented`: a bevelled two-segment control, used for the faction toggle with crests. Restyles `ui/Segmented.svelte` and the faction toggle.
13. `TabStrip`: the underline tabs (Damage, Tanks, Healers). Small restyle.
14. `Select`: the dark bevelled select with a caret ("All classes"). Restyles `ui/Select.*`.

**Data**

15. `TierPlate`: the tier letter plate, in two sizes.
    - Column plate spanning its rows: S is filled gilt, A silver, B and C bronze or umber.
    - Inline badge: the S next to "#2 of 20".

    Replaces `tier-plate.css` and the column in `RankGroup`.
16. `RankRow`: the hairline gilt rules, a raised hover, and the own row in an oxblood tint with its edge. Restyles `ui/RankRow.svelte` and `rank-list.css`.
17. `Meter`: a bar in a recessed dark track, filled in the class colour. Restyles `ui/Meter.svelte`.
18. `Crest`: the spec icon in a class-coloured ring. Exists; only the ring weight changes.
19. `Figure`: a small label over a value, as in "DPS / 1,041.9" and "Gap to #1 / −4.0%". Exists as `ui/Figure.svelte` and `BigFigures`; restyle.
20. `Delta`: "▲2", "−43.7", "–". Exists in tiers; promote it to `ui/`.
21. `ColumnHeads`: exists; restyle.

**Page head**

22. `PageHeader` with `ArtBleed`: the title, meta line, tabs and controls on the canvas, with the painted art masked in from the right. `ArtBleed` is new; `PageHeader` exists.

## Layer 2: patterns (what /tiers composes)

- `SpecHero` = `Plate level="ornate"` + `Crest` + `TierPlate` (inline) + `FactionLabel` + `Figure`s + `Button` primary and secondary. It exists; it gets recomposed on the new primitives.
- `RankTable` = `Plate` + `PlateBand` + `ColumnHeads` + `TierPlate` column + `RankRow`s with `Meter` and `Delta`.
- `PageHead` = `PageHeader` + `ArtBleed` + `TabStrip` + `Select` + `Segmented`.

When these patterns match the reference, /tiers matches it.

## Extending to the rest of the site

Most of the site is the same primitives. Here is what each area needs beyond them.

| Area | Built from | Needs its own design |
|---|---|---|
| Home | SpecHero, RankTable excerpt, Plate, ItemRow | nothing new |
| Best in slot | Plate, ItemRow, Meter, Button, Select | paperdoll frame in the gilt language (reuses `GiltCorner`); item tooltips stay game-dark |
| Guides | Plate framed, PageHeader | `ReadingPanel`: long prose on a flat panel with no grain under text, about 70 ch wide |
| Sim, planner | Plate, StatTable, Figure, Button | chart palette on leather (axes, grid, series at 4.5:1); talent trees keep their own art |
| Logs, reports, rankings | RankTable, StatTable, Plate | charts as above |
| Guild pages | Plate, RankTable, ArtBleed (cave art) | roster table density |
| Account, settings, setup | Plate, Button | form set: `Field`, inset dark input, `Switch`, `Checkbox`, `SettingsRow` |
| Dialogs, sheets, toasts | Plate ornate | `Overlay`, `Sheet`, `ConfirmDialog` and `Notice` styled as ornate plates on a dim scrim |
| States | all | hover, focus (gold ring), pressed, disabled, loading (skeleton on leather), empty, error |
| Phone | Chrome | nav becomes a drawer with the same torn edge; the top bar keeps the tear |
| Addon, companion, apps, Discord | tokens | token values flow through `design/tokens/build.mjs`; ornaments exported as images for the addon and apps |

## Not in the reference, so it has to be designed

- every interaction state
- the phone layout
- forms, dialogs and charts
- the BiS paperdoll frame
- a long-text page

Each should be mocked in the same language and passed by the personas before it is built.

## Build order

1. Materials and assets: tokens, the recoloured tear, gilt corner, metals; decide on the header art.
2. Shell: Chrome, NavItem, NavSection, NavBoostCard, SearchField, BoostPill, CharacterChip. Every page changes at once here.
3. Surfaces and controls: Plate levels, PlateBand, Button, Segmented, TabStrip, Select.
4. Data: TierPlate, RankRow, Meter, Figure, Delta, ColumnHeads.
5. /tiers recomposed and checked side by side against the reference at 2576 until it matches; personas.
6. Home and BiS on the same pieces; then the areas in the table above, each with a mock of its own new parts first.
