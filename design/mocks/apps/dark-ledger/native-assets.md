# Dark ledger off the web: native components, assets and tokens

Mocks: `design/mocks/{companion,apps,discord}/dark-ledger/*.html`, rendered by `design/mocks/_ledger/render.mjs`.
Source of truth for every material: the web's `ledger.css` (copied unchanged into `design/mocks/_ledger/`).

## Assets each platform needs

| Asset | iOS | Android | Companion | Discord (Go renderers) |
|---|---|---|---|---|
| Gilt corner (`ledger-corner.svg`, one corner, mirrored ×4) | PDF vector in Brand.xcassets, `preserves-vector-representation`; replaces `frame-corner` | VectorDrawable `ic_gilt_corner.xml` (gradient fill needs API 24, fine) | the SVG as is | rasterised at 44 and 72 px from the SVG at 2x into `api/internal/brand/art/` |
| Leather tile (the grain) | 384 px seamless PNG at 2x/3x, drawn as a `Image(resizingMode: .tile)` under the chrome colour | 384 px WebP in `drawable-nodpi`, `BitmapShader` REPEAT | CSS `--grain` (no asset) | 384 px tile in `brand/art/`, tiled by `paint.go` |
| Torn edge | one path exported from the `--tear-bar` polygon as a `Shape` (top bar foot, tab bar head = same path flipped) | same polygon as a `GenericShape`; one source file generated from ornaments.py | CSS clip-path (exists) | the polygon drawn into the sheet band and raid header |
| Wax seals (`boost-v2`) | 48/64/96 px @2x/@3x for guild cards | WebP 48/64/96 in `drawable-nodpi` | not used | 112 px badge on the guild card (exists), 64 px Supporter role icon (new) |
| Tier plates S/A/B/C/D | `TierPlate` drawn in SwiftUI (gradients + clip polygon from `.boss`), no bitmap | Compose `Canvas`, same polygons | CSS | not drawn |
| Oxblood ribbon | iOS tab bar bookmark: `Shape` with the notched tail, gradient + 1.5 px gilt edges | Material `NavigationBar` indicator: custom `indicatorColor` is flat, so draw the enamel pill in the item's icon slot | the web door ribbon (CSS) | not used |
| Tab glyphs | existing `tab-*` vectors, tint `ink.icon`, on the ribbon `ribbon.ink` | existing `ic_tab_*` | site icon set (exists) | not used |

Native components to build once and reuse: `LedgerChrome` (bar + tab bar, leather + tear), `Plate(level: plain|framed|ornate)`, `LedgerButton(primary|secondary|danger|quiet)`, `Segmented`, `Meter`, `Crest`, `RankRow`, `ItemSocket`. Native controls stay native (switches, pickers, sheets, system back, search); only their tint changes.

## Token additions build.mjs must emit

`tokens.json` has no ledger values yet; `ledger.css` hardcodes them. Add them under existing top groups (build.mjs rejects new top groups), with `css` names matching ledger.css so the web reads the same source:

- `color.ledger.*`: `surfaceCanvas #16110d`, `surfaceChrome #2a1e15`, `surfacePanel #241a12`, `surfaceHero #3a2817`, `surfaceRaised #2f2117`, `surfaceInset #150e09`, `ink1 #f2e6cf`, `ink2 #bdae96`, `ink3 #a8957a`, `inkIcon #b8945c`, `metalGilt #d8b25a`, `metalGiltHi #f3d993`, `ruleGilt rgba(216,178,90,.32)`, `ruleGiltSoft rgba(216,178,90,.16)`, `rimPewterHi/rimPewter/rimPewterLo`, `oxbloodHi #8a2418`, `oxblood #6c1f12`, `oxbloodLo #5a160b`, `oxbloodEdge #2c0500`, `ribbonInk #fbe3bd`, `bronzeHi/bronzeLo`, `lineInset #4a3d34`, `up #7fc86a`, `down #ec6a55`, `warn #e0a54a` (amber: not answered, late, a missing flask; css `--warn`, today in _ledger/mock.css), `dangerInk #f08a74`, `focus #f0cf73`, `ownRow #4a1d14`.
- `gradient.*`: `oxbloodEnamel`, `ribbon`, `bronzeFace`, `pewterRim`, `metalS/A/B/C/D` and their `boss` gradients (stop lists, as `bandFade` is today), so Swift `FSGradient` and Kotlin `FsGradient` get them.
- `color.tier.*`: drop the per-platform split; the metals (S gilt, A silver, B bronze, C umber) go to every output, the quality colours stop meaning tiers.
- `elevation.plate`, `elevation.plateOrnate`, `elevation.button` (the drop shadows); `radius.plate 6`, `radius.ornate 7`, `size.chamfer 6`, `size.giltCorner 38` (phone) and `44` (sheet).
- Go (`api/internal/brand/tokens_gen.go`): `ColorLedgerMetalGilt` becomes the default embed colour (replaces `ColorForeverAccent #0093B2` in `item_embed.go`, `notify/embed.go`, `raid_embed.go`); `ColorLedgerInk3 #8c7961` replaces `ColorForeverMutedCard` for locked raids; kill, wipe, class and quality colours stay.
- Companion Go (`companion/internal/brand`): `surfaceChrome` for the Windows title bar and `surfaceCanvas` for the window ground.
- `colors_gen.xml` (`androidXml: true`): `surfaceCanvas` (window and splash), `surfaceChrome` (system bars), `metalGilt` as the notification accent (replaces the turquoise seal).
- Retire for the apps: `color.base.selected` (turquoise), `color.forever.tabOn/tabOff`, `color.forever.seal`, `sealTrack`.

## Rulings in these mocks

- The app icon moves to the oxblood seal (web/public/art/book/seal-256.webp, AppIcon-1024 regenerated from it); the teal LX coin retires with the turquoise tokens, so the push header and the home screen show the same seal as the site.

- Oxblood on native is the active tab only (iOS bookmark ribbon, Android indicator) plus the primary enamel button and the own row, as on the web. Badge counts and the Activity unread dot use `oxbloodHi`, as the web's unread dot does; a badge equals the unread rows.
- No Boost pill in the apps: buying stays on the web.
- Discord keeps its own buttons and type; we own the colour bar, thumbnail, images and footer seal.
- Sign-up answers are product copy and stay as they are: Going, Late, Bench, Maybe, Can't (shared.raid.answer.*), nothing filled before the player answers. On iOS the expanded raid push is a Notification Content Extension (a plain plate with the role bars, no ornate frame) above the system's own action list carrying the five answers; Android shows three action buttons at most, so its push carries Going, Late, Can't and Bench and Maybe stay on the raid page.
- Painted art goes where the website puts it: the raid plaque's cave (web/public/art/cave-*.webp) behind the raid cards in the apps and the Discord raid header, under the web's hero veil.
- A boss or zone icon (raid widgets, the /report thumbnail, Activity rows) takes the neutral `lineInset` frame; quality rings are for items only. Characters and applicants always take the ringed spec crest.
- Copy is unchanged from apps/shared/copy: the drawer reads Tiers, Sims and Logs and reports (`menu.*`) where the web nav says Tier list, Sim and Your reports. Aligning those is a copy decision for the owner, not part of this restyle.
