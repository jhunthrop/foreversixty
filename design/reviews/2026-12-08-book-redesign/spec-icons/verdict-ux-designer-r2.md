# Spec crests (plan D1): ux-designer re-gate r2

Reviewed: regenerated priest-discipline.webp, paladin-holy.webp, masters/priest-discipline.png, compare.png.

## Verdict: SHIP

## MUST status
1. Arms / Assassination duplicate: CLOSED. Client TalentTab icon is the same for both (confirmed in the build's talents JSON); kept as the game shows it, recorded as deliberate in spec-crest.test.ts, and the new test pins byte-identity exactly when the client icon matches. Wiring note: where both specs appear in one grid (tier list), the class crest or class colour beside the crest must carry the distinction.
2. Bright backdrops: CLOSED. Discipline and Holy Paladin now have a dark rim (near-black grey and dark amber) like the class crests; the silhouette reads at 64 and 128 px.

## SHOULDs (non-blocking)
1. Discipline now reads as a bright feathered square on a dark disc (corners of the icon's own frame visible at 128 px). Faithful to the whole-icon rule and the class crests do the same, but the square is more obvious here. Consider a larger feather for icons whose edge luma is high.
2. compare.png as I viewed it still showed the pale Discipline master; the masters and WebP files are fresh (17:18:57) and correct. Re-shoot or confirm the sheet is not cached so the review artefact matches the shipped files.
3. Carry over from r1: typed SpecSlug in spec-crest.ts; check 28 px legibility of Frost Mage, Balance Druid, Discipline when wired.
