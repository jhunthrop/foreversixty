FIX

# Survival playstyles, build review (ux-designer), 2026-12-07

Reviewed: build/ captures (guide and BiS, melee and weave, 360/1280/2000, Weaving section, dark socket) against design/specs/2026-12-07-survival-playstyles.md. Character page, planner, sim strip and addon reviewed from code only (not captured, so not verified).

## Deviations
1. MUST FIX. Guide weave At a glance (guide-weave-1280.png): two columns, no Priority column. Spec 4.1 requires build, priority, stats. The weave player gets no rotation answer above the fold. Draw the weave priority list (Auto Shot, Serpent Sting, Arcane Shot, Multi-Shot "2 or more targets", Raptor Strike, Mongoose Bite "When lit", Immolation Trap "In melee") from the weave APL read.
2. MUST FIX. Weaving paragraph 2 ("a melee visit every two or three Auto Shots, not every one") contradicts the sim result: weave only wins (+0.8%) stepping in after every Auto Shot with no Strider Kick. Rewrite to the sim's advice. Also state that the gain is small; weave is a style choice, not an upgrade. No figure in prose (feedback-prose-never-quotes-nightly-numbers).
3. MUST FIX. Broken or empty first-cell icon at the top left of the Beast Mastery and Survival trees (guide-weave-1280, guide-melee-1280). Missing-icon flash is a spec 11 blocker class.
4. MUST FIX. Melee guide tree headers overlap ("Beast Mastery" over its count, "Marksmanship 12" collides with the Survival icon, guide-melee-1280). Likely pre-existing; confirm on main, fix if ours.
5. POLISH. The Playstyle group sits in the spec tab row as bare "Melee Weave" with no "Playstyle" label at 1280. Spec 4.1 wants a labelled group after the spec group. Acceptable only if the tab row is the shared ControlBar.
6. POLISH. bis-weave-1280 and the socket shot are captured with a stuck helm tooltip over the doll. Re-shoot the socket without hover so the dark socket is the subject. The socket itself, "Off hand / Two-handed" at 360, the marker line and "1,013.9 DPS, simmed" match spec.
7. POLISH. BiS weave shows no weapon alternatives (spec 4.2, tenet 4). The fixture may carry one pick only; confirm with real weave data before Weave turns on.
8. Stat rows show no numbers in the guide weave glance while BiS weave shows weights. Correct per spec only if the weave band is absent; the flag-on fixture should be consistent.

## Disabled Weave segment ruling
Hide it while the flag is off. Reason: the dimmed segment on the live melee page (guide-melee-1280.png, "Weave" at .4) advertises a feature that does not exist, and its only explanation ("No weave list yet.") is a title, which phones never show (spec 5 says the marker is never a tooltip-only carrier). Spec 3 rule 3 already says one style shows no control. A hidden group also has no layout change to reverse later except the group appearing. Amend spec 5: "Disabled" applies only when the flag is on and a single level or band lacks data (for example a weave band missing at a given level); the flag-off state shows no Playstyle group on any surface, and the phone summary reads "Survival Hunter" with no style.

## Checklist (spec 12)
- Guide melee/weave 1280 and 360, Weaving section: captured; priority column missing.
- BiS melee/weave 1280, 360, 2000, socket: captured; socket shot needs a re-shoot.
- Marker line, "simmed" unit, "Two-handed" copy: ticked.
- Sim, tier, planner, character, addon, persistence, Lighthouse: not captured, not verified.

Verdict: FIX. Items 1 to 4 and the hide ruling, then re-shoot.
