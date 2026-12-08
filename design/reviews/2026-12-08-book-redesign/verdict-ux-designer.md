# UX designer verdict: torn-page book, F-lit (2026-12-08)

Reviewed: every PNG in design/mocks/web/torn-nav/shots/review/ plus the README token sheet.

**VERDICT: SHIP WITH FIXES**

Content now reads as clearly as the nav. Class-coloured names, metal tier letters and the hero card hold up at 1440 and 1920. The open items are phone, states, and the pages the mock does not show.

## Boost: pick A

Reason: Boost is a secondary, occasional action. A (f-lit-topbar-a-2x) is an ink-ruled button with a 30 px seal, so it sits in the same visual register as the mail and bell beside it. B (f-lit-topbar-b-2x, f-lit-bis+b-1440) is a dark gilt ribbon whose 40 px seal overhangs the bar. It is the heaviest object in the bar and competes with the nav's red ribbon for first read. B also introduces a third ribbon language. A keeps the red-ribbon language for "you are here" only. A still shows the guild level seal (II).

## MUST

1. Phone has no way to boost: the 390 bar hides Boost (f-lit-phone-closed-390) and the menu's guild card (f-lit-phone-open-390) is a progress readout with no button and no guild name. Add a "Boost <guild name>" button to the card, 40 px high, secondary style.
2. No interaction states are shown or tokenised for leather surfaces (hover, focus-visible, active, disabled for rows, tabs, toggles, Best in slot / Guide buttons, selects). Spec: focus-visible = 2 px `#ffec71` ring, 2 px offset, on the desk and panels; 2 px ink `#24180e` ring on paper; keyboard and touch parity; row hover is the shown `rgb(255 226 180 / .06)` plus a 3 px left edge in the class colour.
3. Two identical red ribbons mean different things at once (nav door = this page, desk-side row ribbon = you; f-lit-1440, f-lit-row-2x). On phone the row ribbon clips at x=0 and reads as a stray red tab (f-lit-phone-closed-390, left edge beside the S row). Make the "you" marker a different object (gilt bookmark pin or 3 px oxblood left edge) or drop it on phone.
4. Home (home-1440) contradicts the decisions and tenet 14. It leads with a marketing hero ("Play your class better") for a signed-in player. It also reintroduces a parchment mat in the content, the thing F-paper lost on. The bottom 320 px above the footer is empty. Re-spec home to open on the player's spec hero card with the next step, with art as a background of that card, not a mat.
5. No scrolled capture exists, so the sticky bar against the tear is unverified (content passing under a 3 px-pitch torn edge, the 16 px gutter strip, the stuck control bar on BiS). Implementer must attach 1440 and 390 shots scrolled 600 px, on tier list and BiS.
6. `background-attachment: fixed` (README: body and control bar) is not supported on iOS Safari and is janky on Android. Specify a fixed-position pseudo-element layer for lamp, falloff and tile instead, with no layout shift and no missing-texture flash (colour `#1a120c` first, tile fades in).

## SHOULD

1. Three active-indicator languages on the desk: 3 px `#e0533c` underline (tabs), pill (faction toggle, f-lit-bis-1440), ribbon (nav). Make the faction toggle use the underline or give the pill a defined state spec.
2. BiS "Where to go" (f-lit-bis-1440): every row is gold link text, and "Quest" and "Vendor" tags read as links. Only links gold; tags muted `#cfc5b6` in a chip.
3. Selects ("Night Elf", "All sources") share the gold-bordered secondary style with the hero's Guide button. Give selects a trough style (`#110a05` inset).
4. Page title (about 26 px) and hero name (28/32) compete in f-lit-1440. Hero name 24, or title weight lowered.
5. Phone tier rows wrap names to two lines ("Marksmanship Hunter", "Beast Mastery Hunter") and the tier column takes about 70 px of 390. Shrink the tier plate to 36 px and ellipsise or allow a uniform two-line row.
6. Phone hero meta "#2 of 20 [crest] Horde damage specs" wraps badly. Use "#2 of 20 · [crest] Horde".
7. Phone menu open: bell badge and avatar of the bar behind show to the right of the tear while the X sits on the paper (f-lit-phone-open-390). Add a 50% scrim and hide the bar behind.
8. 1920: the header rule runs to x=1870 while panels end at 1855 (f-lit-1920). Align both to the content column.
9. Column heads ("#", "Spec", "DPS", "vs #1") are about 11 px. Raise to 12 px.
10. The phone merges mail and bell into one badge (4). Say how, with copy, in the spec.
11. Gap to #1 (the actionable number) is the same weight as DPS in the hero. Make the gap figures `#fffaf0` 600 and DPS muted.

## Rollout risks

- Forms, inputs, checkboxes, modals, toasts, dropdown menus: only the search field (on paper) is specified. Settings and guild admin need a leather input token set.
- Charts (sim, log reports, rankings graphs): palettes tuned for the old dark blue. Check every series at 4.5:1 on `#2b1d13`.
- Long-form guides: 16 px text on textured leather at a long measure. Needs a flat panel, no grain under prose, a max measure of 70 ch.
- Wide tables (reports, rankings, guild rosters) at 360: the tier list is the easy case. Sticky first column on leather needs its own shadow token.
- Talent planner: icon trees on top-lit panels. Check the top-lit highlight does not wash the 44 px under headers.
- Guild pages: boosted cards (framed II, lead III per boost style rule) are not mocked next to bookplate frames. Two frame languages collide unless one is defined as the other's superset.
- Quality colours on panels: blue Rare `#0070dd` at 4.1 on dark. Keep item text on the tooltip ground.
- Torn edge: tear path is built from fixed 248/56 px lines and seed 1108. A nav taller than a short viewport (landscape phone, 360 x 640) needs a scroll spec. The tear must not be redrawn at hydration (CLS).
- Texture weight: three 2x webp tiles plus fibre strip against web/lighthouserc.json budgets. Preload only the paper tile.
- Accessibility modes: forced-colors, prefers-contrast and reduced-motion have no fallback for ribbons, shadows and tiles.
- The "you" ribbon assumes a 48 px left gutter. Pages with edge-to-edge content (paperdoll at 1024, guild banners) leave no desk to hang it on.
