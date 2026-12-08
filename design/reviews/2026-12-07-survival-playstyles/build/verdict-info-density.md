FIX

Reviewed: all 15 captures (guide, weaving anchor, BiS at 360/1280/2000, weave socket). Melee is dense; Weave under-uses data the repo already has.

MUST
1. Guide At a glance, Weave (guide-weave-1280/2000/360): no priority column. Spec 4.1 puts the weave priority (Auto Shot, Serpent Sting, Arcane Shot, Multi-Shot, Raptor Strike, Mongoose Bite, Immolation Trap) with icons and the three conditions beside the build; melee has its Rotation column, Weave has an empty middle. Source: weave APL guide-rotation read, else the guide frontmatter styles map. If the APL is not in, the Weave segment should stay disabled per the spec gate.
2. Guide stat priority (Weave) shows seven bare names, no bars and no scale factors, no hit cap line, no "1 point of agility = x DPS". The same page set's BiS weave rail already renders weights (Agility 1.00, Crit 0.91, Hit 0.68, Intellect 0.59), hit_to_cap and DPS from the weave band, so the band exists. Read the same band in the guide so both pages agree; the bare list also lists Strength and Attack power the band does not weight.
3. Talent frames: tree header counts collide with the names in both styles ("Marksmanship20", "Mast 0", "Survival 33"), and the first node of each tree renders a broken icon in the grid (top-left of all three trees, guide-weave-1280 and guide-melee-1280). Fix before ship.
4. BiS weave weapons: Main hand, Ranged and the empty Two-handed off-hand sit in the list as bare rows under "World / BoE" with no source line, no DPS delta and no runners-up. Spec 4.2 requires alternatives under each weapon with icon, quality colour and source, and the doll's weapon cells (tiny, bottom) need the enchant as line 2. The weapons are the weave's headline pieces and are the thinnest rows on the page.

SHOULD
5. Weaving section rail (guide-weaving-1280): the Builds row is cramped and wraps tree totals onto three lines beside the links; give it one line and use the rest of the rail for the weave priority (same data as item 1) so the section has a figure next to its prose. Link "Compare melee and weave in the sim" is correct.
6. Style delta: nowhere does a page say how Weave compares with Melee. Show a relative gain only ("+x% over melee", from the sim delay/compare output in design/reviews/2026-12-07-hunter-weave-sim) in the BiS head beside the figure and on the sim compare link, never a report number in prose. Needs the compare result published as data; until then omit.
7. BiS head figure "1,013.9 DPS, simmed" is data-rendered and correct; add the melee band figure's delta once item 6 exists. Marker line "Weave is simmed, not yet checked against logs." appears once per panel on guide and BiS, as specced.
8. At 360 the doll strip is good (icon, name, slot, all 18 cells, Change control). The Where to go chips are orphan-wrapped; keep them.

Prose check: Weaving paragraphs carry no report numbers (relative cadence words only). Pass.

NEEDS DATA
- Weave band stat weights and DPS published to the guide payload (exists for BiS, missing for guide).
- Melee vs weave compare delta as a relative gain.
- Weapon runners-up sources for weave (items without loot sources are dropped by rule).
