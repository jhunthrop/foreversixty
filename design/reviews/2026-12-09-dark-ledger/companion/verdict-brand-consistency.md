# Brand consistency: companion, dark ledger

Reviewed: the 105 captures in this folder (800x620, 560x480, plus 1100 for some states), compared with design/mocks/companion/dark-ledger/png/01-10, design/mocks/web/dark-ledger/reference-tiers-2576.png and the web captures in this review folder.

Web counterpart: the site shell. It has the torn leather chrome, the oxblood silk nav ribbon, leather plates, an ornate frame on the lead plate, and enamel and gilt-bronze buttons.

| # | Element | Finding | Class |
|---|---|---|---|
| 1 | Grounds and chrome | `--surface-canvas`, `--surface-chrome` and `--ink-1` come from tokens.json (`color.ledger`). The Go title bar (chrome.go) uses the same three tokens, and chrome_test asserts they match the CSS. | OK |
| 2 | Art | Leather, the torn edges, the painted seal and frame-ornate.svg are copied byte for byte from web/public/art. assets_test walks every embedded art file. | OK |
| 3 | Nav | The oxblood ribbon marks only the active door. Selection elsewhere is gold (the switch, the focus ring, the quiet links). | OK |
| 4 | Buttons | Primary is enamel and secondary is gilt-bronze over a pewter rim, as button.css builds them. Danger is the web's wipe outline, not the mock's iron plate. | ALLOWED (the web is the reference) |
| 5 | Copy | Every new string goes through apps/shared/copy/companion.json and the generator: the reports band, the chip's idle and down states, and the forget title and body. There are no em dashes. | OK |
| 6 | Status dot | The hero showed a red dot when signed out while the chip showed grey. | DRIFT, FIXED (grey in both) |
| 7 | Type | Title face for page headings and the hero, sans for body text, and mono for the game path, as on the web. | OK |
| 8 | Platform idiom | Native title-bar colours, a hover tooltip on the folded nav at 560, and a native select and switch. | ALLOWED |

NICE: on the mock, a credited character name in Reports carries its class colour. The report rows in the status payload carry no class, so that needs data.

VERDICT: CONSISTENT
