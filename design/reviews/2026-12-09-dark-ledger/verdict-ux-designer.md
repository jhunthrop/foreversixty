# ux-designer: dark ledger ship gate, 2026-12-09

Verdict: **FIX** (SHIP WITH FIXES once the MUSTs below land)

Inputs: the spec design/specs/2026-12-08-dark-ledger-components.md, both references, the committed captures, plus extra captures from a local build of HEAD b0f8fd03a (tiers 1024/1280, focus/hover, Alliance at 1440, Home/BiS/guide/guild at 360 full page, guide body at 1440). The extra captures are in the session scratchpad, not committed.

## /tiers against the reference (2576 side by side)
Matches region by region: leather chrome with one torn edge, oxblood ribbon on Tier list only, ornate hero plate with gilt corners, the #3 neighbour, figures and the two buttons, plate band with Copy CSV, the S/A/B/C metal column spanning its rows, own row in the oxblood tint, class-coloured meters, Delta column, nav Boost card. The faction toggle correctly presses Horde (the reference's Alliance press is the known image error). At 1440 and 1280 the hero folds sensibly; at 360 the sticky "Fury Warrior #2 · 1,041.9 DPS · −4.0%" summary and the two-line rows read well. Focus on the class Select is a clear gold double ring; buttons show distinct rest, hover, pressed and focus.

## MUST
1. **/tiers (and every page), 1024 to 1279, nav rail Boost card.** The rail hides the card's title, meter, line and button, but the button still draws: a cut-off "B", the seal and a red button reading "st C" spill out of the 72 px rail (tiers-1024.png, reproduced on HEAD). Cause: `.nav-support-boost { display: none }` lives in `@layer components` in styles/shell.css, and `button('primary')`'s `inline-flex` utility wins. Show only the seal in the rail.
2. **Guides (and every default-tone Meter), all widths, the Stat priority bars.** The bars render as empty tracks: Agility 1.00 shows no fill (guides-spec-1440, guide 360). `Meter`'s default tone is `bg-accent`, and `--color-accent` was retired in 5d8998463, so no `.bg-accent` rule exists in the build. Same dead class in GuildSupport.svelte (the guild's Support progress bar), GuildAnalytics, DpsDistribution, TimelinesView, OverviewBrush. Map the accent tone to a dark ledger fill (gilt) and remove the dead utility.
3. **BiS, 1440, paperdoll title plate.** "1,015.6 DPS" runs past the plate's right end; "DPS" hangs off the ribbon (bis-1440.png). Fit the figure inside the plate.

## SHOULD
- BiS, 1440, toolbar: the race Select's right edge touches "Night Elf · 0.3% under High Order Skyborne"; the "Gear" and "Level" labels float detached from their controls.
- Guild directory cards (boost-guild-cards@2x): the "Alliance" tag has no crest beside it (owner rule: every faction label shows its crest; the emblem alone is not the label).
- Guild, 360: the tab strip cuts "Progressic" with no fade or scroll cue.
- /tiers, 360: no class filter ("All classes" is missing on the phone).
- Captures: boost-nav-l0@2x pairs level 0 with "6 boosts · 4 more for level III"; recapture with a level-0 fixture (0 boosts) so the l0 state is actually shown. account-1440 shows only the API error state; add a populated account capture.
- Guide, 1440, Overview: Strengths and Weaknesses columns are about 22 characters wide; the ReadingPanel (~70 ch) from the spec is still to come.

## Owner-rule checks
Class colours unchanged (shaman #3f8fe0 on panel 5.05:1, raised 4.6:1). Faction crests on tiers toggle, hero, Home tier excerpt and BiS. Ribbon only on the active door. No em dashes added in src. No glow or pulse on seals (tests guard it).
