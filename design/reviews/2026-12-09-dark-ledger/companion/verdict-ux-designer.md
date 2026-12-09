# UX designer: companion, dark ledger

The one question: "Is my raid uploading, and if not, what do I do?" At 800x620 and at 560x480, the ornate hero answers it first: state, dot, one line, the fights figure, and the one primary action.

Region by region against boards 01-10:
- **Status (01-04, 10):** matches. While logging, the current report moves into the hero foot, as on 01. When signed out, the sign-in button and the browser note sit side by side, as on 03; at 560 the note wraps below the button. Unavailable is grey with no button.
- **Reports (05, 06):** matches: the band "N reports · N fights from this PC", status dots, quiet Copy link, the Copied state, and one action each in the empty and signed-out states.
- **Device (07, 08):** shows the code well, the countdown, the reopen and cancel actions, and the forget dialog with Cancel focused first. A scrim click cancels.
- **Settings (09):** shows the visibility select, the keep-addon switch, the credited character, and a sticky save bar with its unsaved and saved states.

Fixed in this round (MUST):
1. The character select ran past the plate at 560x480. The text column now shrinks and the select clips with an ellipsis.
2. The hero link "Open this report on the site" crowded the frame's bottom-right corner. It is now inset 18px.
3. The dialog's focus ring did not show when the script moved focus to Cancel. It now shows.
4. The hero dot was red when signed out. It is now grey, as in the chip.

Polish, not blocking:
- The 4-column stats strip on board 01 is not built. The facts rows hold the same data.
- Board 07 shows the countdown as a big number; it ships as one sentence.

Verdict: SHIP
