# Wow-player verdict r5 (2026-12-11)

Pages: WCL import 26g4xo3x4nll (Hyjal Summit, 37 boss pulls, 13 kills) and own log intw7rravd2v. Screenshots: design/reviews/2026-12-09-raid-log/live-r5/*.png (wcl-night, wcl-f27-kill/deaths/rating, own-night, own-f20-kill, 390 variants).

**VERDICT: HOLD (close).** The night page now beats WCL's report page for a raid leader (pull table per boss, boss %, first death with spell and source, best pull, Copy summary). Game words, specs, roles and killing blows read right. Two things a WCL regular would mock still stand: the parse column on our own log, and raw "Spell #" ids in death recaps.

## MUST
1. Parse column on our own log is still nonsense (own-f20-kill-1440.png). Ziggy Bone 150.4k, 2nd highest damage: parse 0. Iloveshrooms 0, Venomterry 0, Serf Loktar 21, Go Hogs 24, Zilyan Heals (95 damage, a healer) 56, Eyehealu Heaps 6. The same panel says "Not rated: Old Gloomlurker has too few logged kills of each spec (20 needed)". Parses cannot exist and exist at once. The imported log handles it right ("No parses yet: a parse needs 20 logged kills of a spec on this boss, and the most any spec here has is 8." and no Parse column). Apply the same rule to every report: no parse column or numbers below the sample floor. Files: web/src/components/report/ReportView.svelte (parse cell / column), web/src/lib/report/format.ts; API rankings parse source.
2. Raw spell ids in the death recap (wcl-f27-deaths-1440.png, first death Gendis Sham 4:37): "Holding: Spell #16323, Spell #17628, Spell #408498, Spell #1223030, Spell #1223031, Spell #1243969, Spell #1249520". A raider will screenshot this. Resolve to names/icons or drop the unresolved ones; never print "Spell #". Files: the death-recap component under web/src/components/report/ (Deaths view) and the names feeding it.
3. Deaths with no cause (wcl-f27-deaths-1440.png): Dax Xa 5:16, Tharim White 5:25 show only "Open", no killer or spell, while their neighbours say "Killed by Lady Starsong". WCL always names the last hit. Show last hit, or "Unknown (no damage event)" if the log truly has none. Same on own-night: pull 3 Priestess "First death 0:06.6 Tilted Rage" has no killer. Files: Deaths view, web/src/lib/report/night.ts (first-death line).

## SHOULD
4. Pull classification is not consistent: own-night Gloomlurker pull 2 is "Wipe 97.9% 0:20.7, 0 deaths" but Ancient pull 4 (0:08.5, 0 deaths) and Priestess pulls are "Reset". A 20-second, no-death pull is a reset. Same on the import: Restoring the Polar God "Wipe 100.0% 1:39, 14 deaths" and Ala'ro pull 1 "Wipe 100.0% 3:40, 19 deaths" read as a bug (boss at 100% after 3:40). If the boss was untargetable or the health source is missing, say "n/a", not 100.0%. File: web/src/lib/report/night.ts (pull kind rules), API boss_health_pct.
5. Header rounds differently from the list: wcl-f27-deaths pull header "Wipe 10%" vs night row "9.6%" for Council pull 5. Use one decimal everywhere. File: web/src/lib/report/format.ts.
6. Buffs panel mixes healer HoTs with consumables (wcl-f27-kill-1440.png): Rejuvenation 36.6%, Regrowth 29.5%, Wild Growth 7.1%, Prayer of Mending 4.4% sit beside Elixir of the Mongoose 99.6%. WCL's buff table is raid buffs and consumables; HoT uptime on whoever is meaningless as a raid average. Filter to consumables/raid auras (Battle Shout, Leader of the Pack, elixirs, flasks). Sort by uptime. File: web/src/components/report/ (Buffs panel) and its aura filter.
7. Multiple deaths per player in one pull (Council pull 5: 27 deaths, 20 players; Gendis Sham dies 4:37, 4:43, 5:24) with no marker for why (Reincarnation, Rebirth, Soulstone, ressed by whom). WCL shows the resurrect. Add a "resurrected" marker or "Nth death".
8. No Parse/rank context on the import even in the honest state, and the Players table shows no ilvl or spec-median. Fine for launch, but say what the player can do ("Rankings for Council of Thorns" link exists, good).
9. Mobile 390 (wcl-f27-kill-390.png): tab row still clipped ("Damag" cut, no scroll cue); several Buffs rows show an empty dark square (Elixir of the Mongoose, Inspiration, Greater Arcane Elixir, Regrowth) where the icon should be. Files: report tab bar component, icon lookup for buffs.
10. Death recap length: first death on a wipe prints ~3 minutes of Wild Growth/Regrowth rows (about 60). WCL caps to the last events before death. Default to the last 5-10 s and keep "Last 20 s" as the expander.

## NICE
11. Boss rows carry no boss icon/portrait; WCL has them in the fight list.
12. "Bandalar, Summit Guardian" etc. are Forever names, not checked against the client; accuracy reviewer to confirm Wild Growth/Bloom/Prayer of Mending/Chain Heal spell names exist in this client.

## Checked and fine
Specs and roles (Protection tanks with shield icon, Feral Bgt Bgt tank-iconed on the import, Barion Protection consistent on own pulls), class colours, Enhancement shaman top damage with one weapon is plausible, boss % on wipes, kill rows 0%, first-death spell+source ("Spore Explosion (Fungus)"), Shadow Word: Death backlash attributed to the spell, night totals add up (13 kills + 24 wipes = 37 pulls; own 27 = 2 + 18 + 7), Copy summary.
