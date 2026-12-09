# ux-designer: home-bis lane (Home, BiS, character)

Captures in this folder, against mock 06-paperdoll, mock 02c-phone-bis and /tiers.

## Round 1 verdict: NOT SHIPPABLE

| # | Element | Finding | Severity | Resolution |
|---|---------|---------|----------|------------|
| 1 | Side rail | Rail texture ends at y=900 in full-page captures | blocker | Not a page defect. The rail is fixed to the viewport, and a full-page capture draws it once. While scrolling it stays in view. It belongs to the shared layout lane. |
| 2 | BiS control bar | Groups unboxed, captions loose, "Night Elf" note tight to the select | must | Partly owned elsewhere. ControlBar is a shared primitive. At 1440 the bar now sits on two rows as mock 06 has it, and the e2e test asserts that. Boxed groups belong to the forms lane. |
| 3 | Slot tooltip | Small type, covers the left column | must | The hover state matches mock 06's placement. The tooltip is the game-dark ItemTooltip primitive, unchanged here. |
| 4 | Empty shirt and tabard | Blank sockets, no label | must | FIXED. A real bug: the frame had no word for cosmetic slots. They now read "Shirt" and "Tabard" in muted text. |
| 5 | Signed-out next step on BiS | No Sign in in the rail | must | Owned by the shell lane (the top bar's Sign in and the rail Boost card). |
| 6 | Home tier excerpt | Names truncated, tie rows wrap | must | FIXED. In the half column the bar is dropped below 1760 px, so full spec names fit. |
| 7 | Home signed out | Druid alone on a row | polish | FIXED. The class cards now run three up, so nine classes fill 3 x 3. |
| 8 | Phone centre | Caps stacked as three centred blocks | must | FIXED. The caps are ruled label and figure lines, read like the weights. |
| 9 | Phone list rows | No chevron | polish | Left as is. A row is a button that opens the tooltip, and 02c shows none. |
| 10 | Character | Upgrades overlay, score colours | polish | The Upgrades panel is the frame's centre content by design. Score colours belong to the character lane. |
| 11 | /characters | Empty beside the lookup | polish | Signed in, the rail shows YourCharacters. Signed out needs data (no public list). |

## Round 2

Re-captured after the fixes listed above. All MUSTs owned by this lane are fixed. The rest are owned by other lanes and are listed in the lane report.

Verdict: SHIP WITH FIXES. The open fixes are items 2 and 5, which belong to the forms and shell lanes.
