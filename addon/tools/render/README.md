# Addon render harness

Pictures of the addon's real frames without the game. The addon's own Lua runs on plain Lua 5.4 over
`addon/tests/wow_mock.lua`, the frame tree is written to JSON, and Chromium lays it out with the client's
anchor rules and paints it. A scenario per board in `design/mocks/addon/dark-ledger/boards/`.

```sh
addon/tools/render/run.sh                  # every board
addon/tools/render/run.sh 01-me 02-gear    # some
```

Pictures land in `design/reviews/2026-12-09-dark-ledger/addon/<board>.png` (`OUT_DIR` moves them). Any
failed dump or paint fails the run.

## Pieces

| File | Job |
| --- | --- |
| `run.sh` | world data, fonts once, then dump and paint each scenario |
| `world.mjs` | items and spells of the Data.lua build into `.cache/world.json` |
| `measure.mjs` | advance widths of the addon's faces into `fonts.json`, for GetStringWidth |
| `dump.lua` | boots the addon from its TOC, logs in, runs a scenario's shots, writes the frame tree |
| `lib/boot.lua` | client globals, fonts, templates, the TOC load and the login events |
| `lib/world.lua` | the item and spell APIs over the world file |
| `lib/measure.lua` | GetStringWidth, GetStringHeight and wrapping from `fonts.json` |
| `lib/snapshot.lua` | each frame's calls replayed into its final state |
| `render.mjs` | textures to data URLs, fonts, then `page.js` in Chromium |
| `page.js` | anchors, strata, layers, texture coordinates, tints, text and the client's tooltip |
| `scenarios/` | one file per board; `velisandre.lua` is the shared character, `NOTES.md` the gaps |

## A scenario

```lua
return {
	title = "Window, Me tab",
	shots = {
		{ name = "me", label = "optional caption", setup = V.setup({ level = 42 }),
			run = function(ns, state, Boot)
				return { frames = { V.openHub(ns, state, "me") }, pad = 12 }
			end },
	},
}
```

`setup` is the world before login (`V.setup` takes `inbox`, `ratings`, `level`, `officer`, `equipped`,
`globals`; `false` leaves a file out). `run` works the addon after login and names the frames the
picture is cut to; a shown GameTooltip is drawn and kept in the cut. Several shots make one board,
captioned.

## Environment

- `FS_ADDON_DIR`: another copy of ForeverSixty to load (absolute, or relative to `addon/`).
- `LUA`: the Lua 5.4 binary (Homebrew's by default); dkjson comes from `~/.luarocks`.
- `WEB_DIR`: the web folder whose `node_modules` holds Playwright and sharp (the main checkout's).
- `CHROMIUM_PATH`: a Chromium to use; else Playwright's own, else the newest headless shell on disk.

Times run in UTC so dates in the pictures do not move with the machine.
