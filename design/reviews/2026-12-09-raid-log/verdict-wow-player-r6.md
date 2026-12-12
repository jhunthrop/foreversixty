# Wow-player verdict r6 (2026-12-11)

Screenshots: design/reviews/2026-12-09-raid-log/live-r6/*.png (wcl-night, wcl-f27-kill, wcl-f27-deaths, wcl-f37-healing, own-night, own-f20-kill, 390 variants).

**VERDICT: NO-SHIP**

Big gains: death recaps are now readable (no "Spell #", "Last hit not in the log" is honest), first deaths name a killer, boss % shows "-" when unknown, rounding is consistent, recap is 5 rows with a "Last 20 s" expander. Two r5 items a raider would still mock remain.

## r5 status
1. Parse column on own log: PARTLY FIXED. Panel now says "Not rated: Old Gloomlurker has too few logged kills of each spec at this kill speed (20 needed)" but the rows under it say "has parses" for Fire, Shadow, Marksmanship, Enhancement and so on, and the Players table still prints parse numbers (Serf Loktar 26, Ziggy Bone 8, Go Hogs 17, Zilyan Heals 49). Still contradictory (own-f20-kill-1440.png).
2. Raw spell ids: FIXED (wcl-f27-deaths-1440.png). Names resolve. New problem below (Holding list).
3. Deaths with no cause: FIXED. Shown as "Last hit not in the log" (Dax Xa 5:16, Tharim White 5:25); own-night first deaths all name a source.
4. Pull classification: PARTLY FIXED. Import shows "-" instead of 100.0% (Restoration of Ala'ro pulls 1 and 2, Wild King pulls 1 and 4): good. Own-night still calls Old Gloomlurker pull 2 (0:20.7, 0 deaths) and pull 5 (0:40.5, 0 deaths) "Wipe" while Ancient of Decay and Priestess no-death short pulls are "Reset" (own-night-1440.png).
5. Rounding: FIXED ("Wipe 9.6%" in header and list).
6. Buffs panel: NOT FIXED. Rejuvenation 36.6%, Wild Growth 7.1%, Prayer of Mending 4.4%, Regrowth 29.5%, Ancestral Fortitude beside Elixir of the Mongoose 99.6%, unsorted (wcl-f27-kill-1440.png). Own log: Renew, Rejuvenation, Prayer of Mending, Aspect of the Wild (own-f20-kill-1440.png).
7. Multiple deaths per player, no resurrect marker: NOT FIXED (Gendis Sham 4:37, 4:43, 5:24; Blod Beerweave twice; Momoh Barasi twice).
8. Import context: unchanged, acceptable.
9. Mobile: PARTLY FIXED. Tab row still clipped ("Damage done Healing Dam", wcl-f27-kill-390.png). Dark empty icon squares remain on Greater Heal and Renew in Healing by ability (wcl-f27-kill-1440.png); Buffs icons now fine.
10. Recap length: FIXED.

## MUST
1. Own-log parse contradiction (own-f20-kill-1440.png). Either the log has parses or it does not. Fix: when the panel says "Not rated", show no parse column and no "has parses" rows; if per-spec parses exist, drop the "Not rated" headline and say which spec lacks a sample ("Fire: 5 of 20 kills", as the import already does). Files: ReportView.svelte parse column, rating panel.
2. Buffs panel mixes healer HoTs/self-procs with consumables, unsorted (wcl-f27-kill-1440.png, own-f20-kill-1440.png). A raid buff table is flasks, elixirs, raid auras. Fix: filter to consumables and raid-wide auras (Battle Shout, Leader of the Pack, Elixir of the Mongoose, Greater Arcane Elixir, Inspiration), sort by uptime. Move HoT uptime to the Healing view if wanted.
3. Own-night pull kinds inconsistent (own-night-1440.png): Gloomlurker pulls 2 and 5 are "Wipe 97.9% / 82.0%, 0 deaths, under 41 s". Fix: same reset rule as the other bosses (short, no deaths, high boss %) so a raid leader's wipe count is believable; header line says "7 resets" already, so the table must agree.

## SHOULD
4. "Holding:" line in the deaths recap lists passives and talents as buffs (Maelstrom Weapon, Mental Dexterity, Shamanic Focus, Improved Stormstrike) and a debuff (Mass Insect Swarm) (wcl-f27-deaths-1440.png). Fix: show only real buffs/debuffs that WCL lists as auras; drop talent passives.
5. Multiple deaths: add "2nd death" or a "Reincarnation / Soulstone / Rebirth" marker.
6. Performance rating lists duplicate names "Holy", "Holy", "Restoration", "Restoration" with only colour to tell paladin from priest, druid from shaman (own-f20-kill-1440.png). Add class icons.
7. Mobile tab row clipped, no scroll cue; add edge fade or wrap.
8. Dark empty icon squares for Greater Heal, Renew (wcl-f27-kill-1440.png); fall back to the spell table icon, never a blank.
9. Ribbon on night pages truncates boss names ("Bandalar, Summit Gu...", "The Restoration of Al...", "Nythus the Dreambo...", wcl-night-1440.png, own-night-1440.png). Wrap or abbreviate consistently.
10. Healing view (wcl-f37-healing-1440.png): "Damage Sigmoid" and "Heal" have no obvious Classic meaning; accuracy reviewer to confirm. Check Maelstrom Weapon / Mental Dexterity exist in the Forever client.

## NICE
Boss portraits in pull lists; ilvl/spec median in Players table.
