Verdict: SHIP

Re-gate after commit 71ad7a387. Reviewed tiers-360, 390, 1024, 1440, 1920, 2000, 1440-scrolled-600, 390-scrolled-600, 390-drawer.

MUST
(none open)

Earlier MUSTs, all resolved:
1. RESOLVED. tiers-1920.png and tiers-2000.png: the SpecHero is now filled at every width (Fury Warrior, S, #2 of 20, Alliance, DPS 1,053.1, Gap -4.3%, #1 Feral Druid, Best in slot and Guide). One column, no empty rail.
2. RESOLVED. tiers-390.png, tiers-360.png, tiers-390-scrolled-600.png: the control bar reads "Damage · [Alliance crest] Alliance". The faction crest shows at phone width.
3. RESOLVED. tiers-1920.png, tiers-2000.png: the loose "Role" and "Faction" words are gone. The tabs are Damage / Tanks / Healers, and the Alliance / Horde toggle sits at the right as in the mock.

SHOULD
- tiers-1440.png: the Boost chip at level 0 is still a ring half covered by the ribbon. Draw a complete empty seal or move the ring clear.
- tiers-1440.png: the "you" row (Fury Warrior) has only a thin red left bar. Add the mock's row tint so a player finds their own spec at a glance.
- tiers-1440.png: the S/A/B plates sit on the table edge. The mock insets them.
- tiers-1024.png: the icon-only rail has no hover or focus tooltip and no divider between the groups. Add both.
- tiers-1440-scrolled-600.png: the page ends in an empty dark band and no footer shows. Confirm the footer renders.
- A1.1: the hero gap shows "-4.3%" without the DPS gap and the "Alliance damage specs" qualifier. The mock shows both.
- Spec icon column: Fury and Arms share one crest, as do the three Rogue specs and both Warlock and Mage specs. This is the known blocked item 13.1. Do not sign off A1.1 until real spec icons are in.
- tiers-390.png: at phone width the Boost chip is not visible in the top bar. Check that it is reachable from the drawer.

NICE
- tiers-390.png: spec names fit on one line at 390. At 360 they wrap, which is fine.
- tiers-390-drawer.png: the drawer, ribbon and tear read well, and the page behind it is visibly dimmed.
