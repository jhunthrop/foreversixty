# wow-player verdict: Home, signed in and signed out (book step 4, 2026-12-08)

Seen: home-in and home-out at 1440, 1024, 390 (plus the no-gear and loading shots), the side-by-sides, the grade comparisons. I did not run the page.

The player's question: signed in, "what is my spec worth and what do I get next?"; signed out, "where is my class's best in slot?". Both answers are the first thing on screen. The spec card with Gap to #1 and the three upgrades leads; the class picker leads signed out and every spec is a link. Faction follows the character (Alliance crest, Alliance list). Class colours, quality borders and the red-bar own row in the excerpt are right.

## MUSTs

1. The spec card's numbers contradict each other. "DPS 1,053.1" and "Gap to #1 -4.3%" are the spec's list figure, but the gap row reads "948.6 -> 1,004.2 DPS" for the player's gear, and 1,004.2 is not 1,053.1. A player reads "DPS 1,053.1" as his own, then sees best in slot lands at 1,004. The approved mock was consistent (974.8 -> 1,053.1 DPS, and "-4.3% . 47.6 DPS" on the gap). Either end the arrow at the spec figure, or label the two numbers ("Spec, best gear" and "Your gear"). Also the mock's gap carried its DPS; the build dropped it.
2. "New best in slot" lists Darkmantle Cap twice, once "Assassination Rogue . Head" and once "Subtlety Rogue . Head", each sourced "Saving the Best for Last". Same item, same slot: one row, "Assassination, Subtlety Rogue". And a quest title alone is not a source: Wowhead says the quest giver, the zone, the level and the faction. The fixture row is a Horde quest, shown to an Alliance character. Show the quest as "Quest: Saving the Best for Last (zone)" and hide or tag rows that are the other faction's.
3. Tier moves and the tier excerpt print bare numbers ("1,053.1", "954.7", "774.0") with no unit and no column head. A number without its unit is a defect: "DPS" on the head of each column, or "1,053.1 DPS" on the first row.

## SHOULDs

1. Greenhammer, a top-3 upgrade on the spec card, has a blank dark square for its icon (known upstream). Until the icon lands, show the client's question-mark icon, never an empty hole. Same everywhere an icon is missing.
2. Source column truncates the boss: "Blackrock Spire: Mother Sm...", "Scholomance: Scholomanc...", "Blackrock Spire: Lord Valth...", "Saving the Best for Last" cut to "...Last" at 390. The boss is the whole point. Put the source on its own line under the item (as Wowhead does), or give it the width. "Scholomance: Scholomance..." tells the player nothing. No drop chance anywhere; Wowhead always has it.
3. "Marksmanship Hunt..." is cut off in the tier excerpt at 1440 and 1024 while the bar column has room to give. Shorten the bar, not the spec name.
4. At 390 the excerpt's delta ("best", "-4.3%") wraps to its own line under each name, doubling each row. Keep the delta on the row (drop the bar, keep the number).
5. Item names wrap at 390 ("Smolderweb's / Eye", "Innervating / Band") while the source takes the right half. Same fix as 2.
6. Signed out, the Druid card sits alone on a third row at 1440 and 1024 with empty space beside it. Nine classes in four columns always orphans one; use three columns or a 5-wide row.
7. The hero art is almost black in the build; the mock's mountains and pines are clearly visible behind the card. Owner said "kept hero art". The signed-out band shows a faint cave, signed in nearly nothing. Lift it a step so it reads as art.
8. 1440 and 1920: the right column ends at the excerpt and leaves a tall empty area beside "This week". Pull the tier list into a sticky/continuing column or let the five new-best rows sit to its right.
9. "S #2 of 20 . Alliance" gives a bare tier letter. Say it once the way the tier list does, or give the letter its coloured badge so it reads as a tier.

## Data I do not believe (for the accuracy reviewer)

- "Saving the Best for Last" is Horde-tagged (min level 58) in the fixture; check that Darkmantle Cap's quest and faction are right for Forever, and that it is a reward, not a world drop.
- Pendant of Celerity from Lord Valthalak and Innervating Band from Scholomance: confirm the boss names and that both really beat the previous pick for those specs.
- Lionheart Helm +14.5 DPS (build) versus +22.4 (mock) is fixture variance, but the three upgrades (14.5 + 9.7 + 6.8 = 31) should not exceed the stated 948.6 -> 1,004.2 gap (55.6); the sums are fine, the rest of the gap is slots 4 to 13.

## Warm grade

Pick: ungraded (the shipped art). I measured the top-left quarter of the 1440 and 390 captures: mean colour is identical at 1440 (113/102/90) and one level apart at 390. The grade changes nothing a player can see, so it is churn. Text over the left half of the art reads on both: the card is dark enough that "Fury Warrior", "Pick your spec" and the build line are clear at 1440 and 390. The only issue is the opposite one (SHOULD 7: the art is too dark), and the grade does not fix that.

HOLD
