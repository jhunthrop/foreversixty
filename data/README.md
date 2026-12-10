# data

Pipeline that turns a WoW client build into the JSON and icons the site and the API read.

## Commands
```
uv sync
uv run python -m pipeline fetch --product wow_classic_era            # latest build
uv run python -m pipeline fetch --product <forever product> --build <build>
uv run python -m pipeline fetch-wowhead --build <build>                # the items the client's ItemSparse lacks
uv run python -m pipeline normalize --build <build>
uv run python -m pipeline itemnames --build <build>                   # names for wearables outside items/; normalize writes it too
uv run python -m pipeline icons --build <build>
uv run python -m pipeline tree-art --build <build>                    # then normalize again, so the manifest lists trees/
uv run python -m pipeline loot --build <build> --engine "$FOREVER_ENGINE_PATH"   # needs raw/ and an engine checkout
uv run python -m pipeline phases                                                 # emits web/src/data/phases.json
uv run python -m pipeline phases --check                                         # CI's drift gate; writes nothing
uv run python -m pipeline simdb --build <build>
uv run python -m pipeline simconst --build <build>
uv run python -m pipeline levels --build <build>       # levels.json + spellranks.json; run after simconst
uv run python -m pipeline gametables --build <build>
uv run python -m pipeline specs
uv run python -m pipeline specs --check                               # CI's drift gate; writes nothing
uv run python -m pipeline diff --from <build> --to <build>
uv run python -m pipeline simproto --engine "$FOREVER_ENGINE_PATH"    # only when the engine's protos change
uv run python -m pipeline recorder <WTF/Account/NAME/SavedVariables/ForeverSixty.lua>   # fits the addon recorder's measurements
uv run ruff check . && uv run pytest
```

`fetch`, `icons`, `tree-art` and `gametables` are the only commands that use the network.
`normalize`, `diff`, `simdb`, `simconst`, `levels`, `phases`, `specs` and `recorder` are offline and
fully unit-tested against the fixtures in `tests/fixtures/`. `simproto` and `loot` read a
local engine checkout and are the only commands that need one.

## Recorder report

`recorder` reads what the addon's measurement recorder (`/fs record on`, see
`addon/README.md`, "Measuring for the simulator") stored under `ForeverSixtyDB.recorder` in
the SavedVariables file, and prints the fits the simulator cannot read from the client
tables. The Lua reader is `pipeline/savedvars.py` (the subset of Lua a SavedVariables file
uses), the statistics (Wilson intervals, least squares with standard errors) are in
`pipeline/recorder_stats.py`, and the fits are in `pipeline/recorder.py`. The record's
schema version is `SCHEMA` there and `Recorder.SCHEMA` in `addon/ForeverSixty/Recorder.lua`;
bump both together. The report:

- **Energy**: the commonest uncapped gain (the tick amount) and the median interval between
  consecutive ticks of that amount.
- **White swings**: outcome rates with Wilson 95% intervals by hand and target level minus
  player level, and the mean glancing damage over the mean plain-hit damage.
- **Yellow attacks**: plain Eviscerate hits fitted as `base + points*per_point +
  attack_power*points*ap_term`, each coefficient with its standard error. It needs points
  and attack power to vary; otherwise it says so. Damage is post-mitigation, so fight one
  armor class of mob.
- **Windfury**: weapon procs by unit (player, pet) and the event kind that preceded them
  (`swing_main`, `swing_off`, `special`, `none`), each with the proc rate over that unit's
  counted events, and totem auras applied by unit. A proc logged before its swing is
  reported as `after` and has no rate.
- **Mana**: per (session, five-second-rule state) the commonest gain and its interval, then
  `per tick = a + b*spirit` across sessions, outside and inside the rule. It needs sessions
  at two different spirit values (food, buffs or gear).
- **Shadowfiend**: returns per spell, mean amount and median gap between returns.

Tests (`tests/test_recorder*.py`) run each fit on a synthetic record written the way the
addon writes it.

## Layout
```
builds/<build>/raw/*.csv        downloaded DB2 exports (gitignored). `fetch` then
                                layers the server's hotfix push for the build
                                (wago.tools/hotfixes) into every table but
                                ItemSparse/Item, so every reader of raw/ -- normalize,
                                simconst, trainables, levels, simdb, gen_set_rows and
                                the engine fork's relicmods/periodiccrit/eureka -- sees
                                the server's rows (pipeline/hotfix_push.py)
                                Every wago.tools request goes through
                                pipeline/wago_http.py: one at a time, a second
                                apart (WAGO_MIN_INTERVAL), within a per-run budget
                                (WAGO_REQUEST_BUDGET), and a 403 stops the run.
                                With WAGO_TABLE_CACHE set, table exports are kept
                                there (pipeline/wago_tables.py): a build's shipped
                                tables are downloaded once, hotfixed ones are
                                revalidated after their max-age. `fetch
                                --offline-push` layers the committed push instead
                                of reading wago's hotfix pages
builds/<build>/raw/shipped/*.csv  each layered table as fetched
builds/<build>/raw/wago-push/   the cached push per table and LAYERED.json (what
                                changed per table); `layer-hotfix-push --build <b>
                                --offline` re-layers from it without the network
builds/<build>/raw/hotfixes/{ItemSparse,Item}.csv  the beta client's own hotfix
                                cache, from its `Cache/ADB/enUS/DBCache.bin` --
                                decoded by `python -m pipeline hotfixes --build
                                <build> --cache <path to the copied DBCache.bin>`
                                (pipeline/hotfix_cache.py) and committed as raw
                                inputs (~1.8 MB), unlike the rest of raw/: there
                                is no server endpoint to re-fetch a hotfix from,
                                so these are refreshed by hand after a play
                                session, the same way a controller copies the
                                file off the client. `normalize` merges them
                                over the shipped tables when present
                                (pipeline/hotfix_merge.py) -- a row the client
                                only carries as a hotfix counts the same as one
                                the shipped .db2 export has outright.
builds/<build>/*.json           flat entities: zones, dungeons, items, spells,
                                classes, races, talents, sets, combos
builds/<build>/talents/<class-slug>.json   per-class trees with rank descriptions
builds/<build>/items/<class-slug>.json     per-class equippable items
builds/<build>/icons/<name>.webp           64x64 icons for every talent and item above
builds/<build>/trees/<background>.webp     320x384 background for every talent tree above
builds/<build>/manifest.json    build, product, fetched_at, sha256 per emitted file
builds/<build>/simdb.bin        the engine's SimDatabase protobuf (items, enchants)
builds/<build>/simconsumes.json consumable items and the spells they cast
builds/<build>/simitems.json    the item ids simdb.bin actually carries, for the web's
                                candidate filters. items/<class-slug>.json's own ids are a
                                superset of this file's for a build normalize and simdb both
                                read from the same raw tables (simdb_item_rows's filter is
                                the planner's minus its "has gear value" clause -- see
                                pipeline/simdb/items.py's module docstring) -- but that is
                                not a promise every build keeps: forever.py's items/
                                directory for forever-prebeta is copied wholesale from a
                                DIFFERENT source build's own tables (1.15.9.69722, Classic
                                Era), so it can and does name ids (e.g. 16963) absent from
                                1.60.1.69893's own ItemSparse and therefore from that
                                build's simitems.json -- a real gap, tracked separately,
                                not one this file's filter can paper over on its own
builds/<build>/loot.json        every source the fork database and the client state, by kind
builds/<build>/enchants.json    the enchants Top Gear's picker offers, with slots and classes
                                (stats keyed by the planner's own vocabulary --
                                pipeline/simdb/statmap.py's PROTO_STAT_ALIASES -- NOT
                                contract 10.1 A7's reference_stat spellings)
builds/<build>/suffixes.json    every random suffix and the stats it grants (same planner
                                stat vocabulary as enchants.json above, not A7's)
builds/<build>/simbuffs.json    a display name and icon per sim/request/IDS.md id
curated/loot/*.json             overlays: Forever's own loot facts, with sources
curated/simbuffs.json           the IDS.md ids no name join reaches, with sources
curated/phases.json             the content phase calendar; emitted to web/src/data/phases.json
builds/<build>/spellconst/<class-slug>.json  per-spell constants keyed by spell id
builds/<build>/levels.json      per-level base stats, race offsets and spell crit per
                                intellect, from wowhead's gear planner (absent for a build
                                with no wowhead payload; see "Simulator outputs" below)
builds/<build>/spellranks.json  per class, each spell name's player-castable rank chain,
                                from spellconst/ (see "Simulator outputs" below)
builds/<build>/gametables/<name>.txt  the client's own base-mana, crit and rating curves
curated/{classes,races,combos}.json        hand-maintained Forever facts (committed)
curated/specs.json              the canonical 27-spec list
curated/apl/<spec_slug>.json    one default rotation per spec, with sources
proto/                          the engine's .proto files, vendored, with ENGINE_SHA
pipeline/simproto/              generated Python bindings (committed)
diffs/<from>__<to>.json         added / removed / changed per entity
.icon-cache/<file data id>.blp  raw icon cache (gitignored), so reruns are cheap
```

The site reads `web/src/data/active-build.json` to decide which build directory to
publish; it is a one-line file, `{ "build": "<build>" }`, owned by `web/`. Point it at a
new build only after that build's JSON is committed here. The API follows the same file
(the image carries it as `/data/active-build.json`), so a build fetched here but not yet
activated never changes what the API serves.

## Curated Forever facts
`curated/classes.json` and `curated/races.json` attach `forever_changes` to a row by
`slug`; `curated/combos.json` lists the legal race and class pairs. Every change entry
and every combo marked `new_in_forever` must carry at least one source:

```json
{ "text": "...", "sources": [{ "label": "...", "url": "https://...", "kind": "blizzard" }] }
```

`kind` is one of `blizzard`, `datamined`, `community`, `site` — the same vocabulary as the site's source pills in `web/src/lib/sources.ts`, so a curated source renders without mapping. An
unsourced claim stops the pipeline on purpose: the planner never states a Forever fact
it cannot point at.

Skyborne was carried as a placeholder race with the local sentinel id `900` and
`"placeholder": true` until the 1.60 client (Forever beta) exported real rows: it
turned out to need two, `high-order-skyborne` (id 95, Alliance) and
`windshaper-skyborne` (id 96, Horde) — the client's own per-faction split for a
neutral race, the same pattern it uses for Pandaren and Dracthyr. `curated/races.json`
now carries one entry per slug (only `slug` and `forever_changes`, matched onto the
client row the normal way) instead of the placeholder fields, and `curated/combos.json`
points its Skyborne pairs at 95 and 96 instead of 900. Because era's `ChrRaces` has no
Skyborne row at all, this makes the shared `curated/` directory validate only against
a build that has both real rows — 1.60 and any later one — not against the frozen
`builds/1.15.9.69722`; see `tests/test_curated.py`'s `BETA_BUILD`.

## Simulator outputs

`simdb` and `simconst` read the same `builds/<build>/raw/` CSVs `normalize` does, so run
`fetch` first. `simdb` also reads `sets.json`, so run `normalize` before it, and
`gametables/combatratings.txt` (see below), so run `gametables` before it too. `gametables`
reads nothing local but writes into the build directory, so it needs `normalize` to have
run too. All three refresh `manifest.json` when they finish, so the manifest still covers
the directory.

`simdb` is also a consumer of `items.json`'s two fork-derived columns, `suffixes` and
`faction_restriction` (contract 10.3), which `python -m pipeline loot` writes -- so run
`loot` before `simdb` too. See "New build checklist" below for the order and what
`simdb`'s `_fork_columns` guard actually catches if you get it wrong.

`levels` runs after `simconst` and writes two files the level-aware simulator design
needs (docs/superpowers/specs/2026-09-27-level-aware-sim-design.md): `levels.json`,
per-level base stats, race offsets and spell crit per intellect from wowhead's Forever
gear planner's `baseStats`/`critSpell` page data (`pipeline/levels.py`), and
`spellranks.json`, per class, each spell name's player-castable rank chain, from
`spellconst/<class-slug>.json` (`pipeline/spellranks.py`). `levels.json` needs the same
`raw/wowhead-gear-planner.js` `fetch-wowhead` writes, plus the build's own
`classes.json`/`races.json` for the ChrClasses/ChrRaces id -> slug it refuses to guess
at; a build with no wowhead payload at all (Classic Era, or a 1.60 build
`fetch-wowhead` has not run for yet) writes `spellranks.json` only, and the CLI logs
why `levels.json` was skipped. `spellranks.json` needs only `spellconst/`, so it is
never skipped once `simconst` has run.

`gametables/` is the one output that does not come from DB2. Vanilla's per-class base
mana and its combat-rating conversions are in the client's `GameTables/*.txt`, which is
what the engine's own `tools/base_stats_parser.py` reads; `GameTables`, `CombatRatings`,
`CharBaseStats` and six other DB2 candidates all 404 on build 1.60.1.69893.

Every CASC read goes through `pipeline/casc.py`, which **pins the build**:
`GET /api/casc/<file data id>?version=<build>`. The version is not optional — the same
id is different content in different builds (`combatratings.txt` is 12,144 bytes on
1.60.1.69893 and 31,614 on Classic Era), an unknown version answers 400, and a bare
request serves whatever wago defaults to, which is retail. The cache is keyed by build
for the same reason. Tree art (`pipeline/art.py`) and icons (`pipeline/icons.py`) go
through the same helper: all three were pinned separately first, and one helper is what
stops a fourth caller forgetting. A 400, a redirect or an unreadable response fails the
run rather than writing a file; a 404 or an empty body is `CascMissing`, which icons
treat as "the client has no art for this one" and everything else treats as an error.

Pinned, six of the seven files the engine's parser names turn out not to exist in this
client at all — they answer 200 with an empty body on 1.60.1.69893 and on Classic Era
alike, because their file data ids were added to retail after Classic forked. So
`gametables/` carries the three the client does ship (`combatratings.txt`, `basemp.txt`
and `hppersta.txt`) and `pipeline/gametables.py` keeps the other six in
`ABSENT_FROM_THE_CLASSIC_LINEAGE` with a test behind it, so the engine lane reads the gap
off a constant. Per-race base Strength, Agility, Stamina, Intellect and Spirit are in
neither DB2 nor `GameTables` and are not emitted by anything here.

`pipeline/casc.py` imports `CACHE_DIR` and `_atomic_write` from `pipeline/icons.py`, so
`icons.py` imports the helper inside `download_icons` rather than at module scope — the
same local-import pattern `pipeline/normalize/__init__.py` already uses.

`simdb.bin` is exactly the engine's `proto.SimDatabase`. It has no item-set and no
consumable field: a set lives on each item as `set_id` + `set_name`, and the engine's
consumables are a hand-written enum table, so the raw material for regenerating that
table is written beside the protobuf as `simconsumes.json`. `random_suffixes` is empty
because `ItemRandomSuffix` 404s on build 1.60.1.69893.

**Weapon damage and speed** used to be simdb-only, resolved from
`ItemDamage{OneHand,TwoHand,Ranged,Wand,Thrown}` the way `item_curves.py` resolves
armour: `dps = ItemDamage<kind>[ilvl][quality]`, `avg = dps × ItemDelay / 1000`,
`min = int(avg × (1 − DmgVariance/2))`, `max = round(avg × (1 + DmgVariance/2))`.
Verified against Classic Era's own literal `MinDamage_0`/`MaxDamage_0` on the 478
weapons unchanged between the builds: 471 exact (98.5%). `pipeline/normalize/
weapon_curves.py` (2026-09-28) is now the one copy of the tables and the formula --
`pipeline/simdb/weapons.py` and `pipeline/normalize/gear.py`'s `weapon_fields` both
read it, since `gear.py` cannot import `simdb/weapons.py` (that module already
imports `column_value`/`int_column` from `gear.py`, so the reverse would be
circular) and duplicating the formula was worse. `items/<class-slug>.json` carries
real damage for a weapon its own `ItemSparse` row states no literal
`MinDamage_0`/`MaxDamage_0` for as a result: 3,574 rows across the 9 classes moved
off the honest zero `normalize` used to leave them at, on build 1.60.1.70009 --
`hunter.json` alone gained 527. A weapon whose `ItemDamage*` row itself has no
entry for its (item level, quality) pair -- the curve tables are gapless from 1 to
their max item level on every build measured so far, so this has not actually
happened yet -- would stay 0, on purpose, rather than be guessed at.

`make loot`'s `pipeline/loot/weapons.py` then overlays the engine fork's own
`weaponDamageMin`/`weaponDamageMax`/`weaponSpeed` (`assets/database/db.json`'s
`items[]`, read the same way `pipeline/loot/gear.py` reads its suffix and faction
columns) onto every `items/<class-slug>.json` id the fork itemises by hand, winning
over the curve-derived value there -- "the fork's own numbers win where present"
(rotation accuracy program design, item 1). A 30-row spot check of ids both sides
know, on the pinned fork (2026-09-28): 29 of 30 exact. The one miss, Balanced
Fighting Stick (6215): the curve derives 15-24, the fork states 18-21 -- real
hand-authored data the generic formula cannot reproduce, not a bug in either side,
and exactly what the overlay exists to prefer. 4,695 `items/*.json` rows won by the
fork's own numbers on build 1.60.1.70009's `loot` run; a fork row with `weaponType`
set but no damage (403 of the pinned fork's 7,553 items) is left alone rather than
mapped to zero, since that is the gap the curve derivation exists to fill.

Three things the sim needs that the planner's `items/` does not carry:

- **Stats that live in a spell.** `pipeline/simdb/equip.py` resolves `ItemEffect` (linked
  through `ItemXItemEffect` on a modern client, `ParentItemID` on an older one) and
  `SpellItemEnchantment` equip spells through `SpellEffect`. On build 1.60.1.69893 that
  is 18 items and 1,329 of the 2,216 enchant rows (40 more name only a weapon skill,
  which `pb.SimEnchant` has no field for, and are dropped with a warning). Every aura
  type it meets must be classified in `STAT_AURAS` or `IGNORED_AURAS`; an unclassified
  one stops the run on purpose.
- **Armour and stats without a column.** These are not re-read here: `simdb` calls
  `normalize/gear.py`'s `resolve_item_values`, the same function the planner uses, so
  the two can never disagree about what an item is worth.
- **Hit, crit, dodge, parry and block as percentages.** The 1.60 client itemises these
  through the full retail `ItemModType` vocabulary -- `StatModifier_bonusStat_31`/`32`
  are literally `ITEM_MOD_HIT_RATING`/`ITEM_MOD_CRIT_RATING`, and 12-15 are the
  defense/dodge/parry/block rating ids -- so `resolve_item_values`'s amount for these is
  combat-rating points, not the flat percentage the engine's `Stat` array is (Forever has
  no combat-rating system of its own; the engine's own rating constants are identity).
  `pipeline/simdb/ratings.py` divides each by this build's own level-60
  `gametables/combatratings.txt` row before it reaches `SimItem`/`SimEnchant` --
  Lionheart Helm's 20 hit / 28 crit is 2%/2% once divided by that row's Hit (10) and
  Crit (14). The planner's `items/` keeps the client's raw rating number unconverted,
  matching what the in-game tooltip shows; only simdb's stats are percentages. Defense's
  factor is 1 at every level Forever's client states, so converting it is a no-op kept
  for symmetry; haste and expertise ratings are mapped to `None` in
  `gear.STAT_BY_MODIFIER_ID` and never reach simdb at all. An on-equip spell's flat stat
  (`equip.STAT_AURAS`) is never converted -- it already states a literal percentage, the
  older Classic convention, not a rating.

`python -m pipeline specs` regenerates `sim/specs/specs.go` and
`web/src/lib/sim/specs.ts` from `curated/specs.json`. Run it after editing that file and
commit all three. `python -m pipeline specs --check` writes nothing and exits non-zero if
either generated file has drifted from the curated list; CI's `test` job runs it, and
`tests/test_specs.py` asserts the same thing. It is the only gate on those two files, so
`data.yml` also triggers on `sim/specs/**` and `web/src/lib/sim/specs.ts`.

`python -m pipeline simproto --engine <path>` re-vendors the engine's `.proto` files into
`proto/` and regenerates `pipeline/simproto/`. Only run it when the engine's protobuf API
changes; `proto/ENGINE_SHA` records which engine commit the committed bindings came from,
and `tests/test_genproto.py` fails if a local engine checkout has drifted from them.

The simulator outputs are generated for **`1.60.1.69893` only**. `builds/1.15.9.69722` is
frozen: its full `normalize` no longer completes, so a simulator output for it could not
be regenerated or trusted. Nothing in `pipeline/` branches on the build string, so an
older-schema build works if one is ever fetched again.

## New build checklist

**The client watcher does this now.** `.github/workflows/client.yml` runs every morning at
03:41 UTC: `pipeline client-check` asks wago.tools for the newest World of Warcraft: Forever
build (`curated/client.json` says which product keys are Forever, and treats any 1.60+ build
under an unknown key as Forever too, so a renamed product or a launch renumbering is still
found; a newer build neither rule claims is a workflow warning), and when it is newer than
`web/src/data/active-build.json` the workflow runs this file's fetch job for it and then
`tools/activate-build.sh`, which is steps 2-10 below as a script: the active build, the
ranking outputs carried forward from the old build until the forced nightly re-ranks,
`weights`/`addon-data`/`Data.lua` and the coach's rule files (`coach-rules`) for the new build, the raid builds' FS1 stamps (`tools/carry-raid-builds.mjs`),
the addon TOCs' Interface number and a patch release tag. Dispatch `client` with a `build`
(and `product`) to move by hand, or with `inspect` to see the diff without committing. The
list below is what the script does and what to check when it stops.

1. Find the Forever product key on https://wago.tools/builds (it appears when the beta client is on the CDN).
2. Run the workflow_dispatch in GitHub Actions with that product, or run fetch, normalize,
   icons and tree-art locally (re-run normalize once more after tree-art, so the manifest
   lists `trees/`).
3. If a table 404s or a column is missing, fix `TABLES` in `pipeline/wago.py` or the
   normalizer, add a fixture row, keep the golden tests green.
4. If `normalize` logs "items not emitted" it also exits non-zero, which stops the
   workflow before it can commit a build with no `items/`. An item stat modifier id is
   missing from `STAT_BY_MODIFIER_ID` in `pipeline/normalize/gear.py`. Add it with the
   right planner stat key, or `None` if the planner does not track that stat, and run
   `normalize` again. Everything except `items/` is still written by the failed run.
5. Run `loot` **before** `simdb`, with an engine checkout: `uv run python -m pipeline loot
   --build <build> --engine "$FOREVER_ENGINE_PATH"`. It needs the build's `raw/` the way
   `simdb` does, plus the fork's `assets/database/db.json` at the pinned sha. It writes
   `loot.json`, `enchants.json`, `suffixes.json`, `simbuffs.json` and `items.json`'s
   `suffixes` and `faction_restriction` columns, which `pipeline/simdb/items.py` reads back
   into `SimItem.random_suffix_options` and `.faction_restriction` (contract 10.3).
   `loot`'s log line states the coverage; compare it against `tests/test_loot_build.py`'s
   constants before committing. Running `normalize` again afterwards clears both columns,
   so re-run `loot` if you do -- `simdb`'s `_fork_columns` guard (next step) will refuse the
   build if you forget, but treat this order as required rather than relying on the guard:
   it cannot tell "loot never ran" from "loot ran and found nothing" on the one shape that
   matters most, a build that skips this step outright and goes straight to `simdb`. If it
   stops on an unresolved IDS.md id, add that id to `curated/simbuffs.json` with the client
   row it means and a source.
6. Run `gametables` before `simdb` -- `simdb` reads the new build's own
   `gametables/combatratings.txt` for its hit/crit/dodge/parry/block rating factors (see
   above) and raises a clear error if it is missing. Run `simconst` too, then run `simdb`
   and commit `simdb.bin`, `simconsumes.json`, `spellconst/` and `gametables/`. `simdb`'s
   `_fork_columns` guard refuses to build when `items.json`'s two fork columns are missing
   outright (an older schema, or a hand-built build directory), when `items.json` has no
   items at all, or when `loot`'s own output (`loot.json`/`suffixes.json`) is already
   sitting in the build directory while every item still reads unrestricted -- the shape a
   stray `normalize` re-run after `loot` leaves behind. It does not catch `loot` simply
   never having been run, which is exactly why step 5 has to come first rather than being
   a convention this step enforces. If `simdb` raises on an unclassified aura, an unknown
   skill line or an unknown stat modifier id, classify it in `pipeline/simdb/equip.py` or
   `pipeline/normalize/gear.py` from the spells that use it and rerun -- do not widen a
   filter to make it pass. If `gametables` raises on an empty download, the new client does
   not ship that file: move it into `ABSENT_FROM_THE_CLASSIC_LINEAGE` and tell the engine
   lane, rather than dropping it quietly. If it raises a 400, the build string is wrong.
7. Run `levels` after `simconst` and commit `levels.json` and `spellranks.json` (see
   "Simulator outputs" above). If it raises on an unmapped ChrClasses or ChrRaces id, add
   the missing row to `curated/classes.json`/`curated/races.json` (or investigate why the
   client one is missing) rather than guessing at a slug.
8. Re-check the APL ranks: `uv run pytest tests/test_apl.py -q --no-cov`. Forever may
   renumber spell ranks, and a rotation naming a rank the client does not have is a
   spell the engine cannot resolve.
   Run `raid-bosses` after `loot` (`uv run python -m pipeline raid-bosses --build <build>`):
   it writes `raid-bosses.json`, the first tier's bosses and loot tied to the client's own
   `Map`, `DungeonEncounter` and Journal rows by name, from which `tools/activate-build.sh`
   regenerates the API's boss table (`api/cmd/genraidbosses`). A raid the client does not
   name is written empty with the status `not_in_client`.
9. Curate the Forever facts under `curated/` with their sources.
10. Commit `builds/<build>/` and bump `web/src/data/active-build.json`.

## Known gaps
- **`builds/1.60.1.70291/dps-per-point.json` is stale (noted 2026-10-13).** Task L1.5
  measured each band on that band's alliance bare BiS set (commit `a4e9ae4f`). Task L1.7's
  rare-spawn rule (`98c9cd2c`) then changed an item in 66 of those 140 alliance (spec, band)
  sets, and its fix round 1 leaves 65 changed. The figures were not re-measured: one ring or
  cloak swap barely moves a per-point weight. The L1.5 re-measure is scheduled in task L9.1
  (the weekly capture loop); until then read the file as measured on the older sets.
- The Classic Era client has no `JournalInstance` table, so `dungeons.json` is empty for
  `wow_classic_era` builds. `JournalInstance` is one of several entries in
  `OPTIONAL_TABLES` in `pipeline/wago.py` (the curve tables and `ItemXItemEffect` are
  the others); any table not listed there fails the fetch on purpose.
- Classic items and enchants grant some of their stats through a spell rather than a
  column. `pipeline/simdb/equip.py` resolves those for `simdb.bin`, so the sim sees them;
  `items/<class-slug>.json`, which the planner reads, still shows only what the client
  states in a column or on the stat curve. On build 1.60.1.69893 the gap is 18 items --
  Forever states nearly everything on the curve -- but 1,329 of the 2,216 enchant rows.
- `SpellScaling` does not exist on the Classic lineage, so `spellconst` carries the
  coefficient columns exactly as the tables state them, zeros included. Vanilla
  coefficients are a convention the engine owns, not data.
- Per-race base Strength, Agility, Stamina, Intellect and Spirit are in neither DB2 nor
  the client's `GameTables` for build 1.60.1.69893, so nothing here emits them.
  `gametables/basemp.txt` covers base mana and `gametables/combatratings.txt` the rating
  conversions; base primary stats stay with the engine's own
  `tools/base_stats_parser.py`. Six of the seven files that parser names -- including
  `octbasempbyclass.txt` and both crit-chance pairs -- are not in this client at all: see
  `ABSENT_FROM_THE_CLASSIC_LINEAGE` in `pipeline/gametables.py`.
- Armour and weapon proficiency is not in the client tables; `pipeline/proficiency.py`
  holds the Classic 1.x proficiencies and must be revisited for Forever.
- Some items have `IconFileDataID` 0 in `Item.csv`, meaning the client itself ships no art
  for them. Those items are emitted with `PLACEHOLDER_ICON` (`inv_misc_questionmark`, the
  client's own placeholder) rather than an empty name, which would resolve to
  `icons/.webp` and 404. On `wow_classic_era` 1.15.9.69722 this affects **33 items across
  174 per-class records** — mostly `Monster - Item` rows, but also real items such as
  Gorehowl (227688) and Flowing Scarf (209423). Each one logs a warning naming the item.
  An item whose `IconFileDataID` is nonzero but absent from `ManifestInterfaceData` takes
  the same fallback; no Era item currently does.
- A talent takes the same fallback when its first rank's spell has no icon the client can
  resolve, and is named `Unknown talent <id>` when that spell has no `SpellName` row.
  Both log a warning naming the talent. No Era talent currently hits either branch, but a
  Forever client with new talent spells is exactly where it would first happen, and an
  empty `icon` or `name` would reach the site as `icons/.webp` and a blank cell.
- `tests/test_build_conformance.py` checks the committed build directory against the
  Phase 1 interface contract (keys, slot and stat vocabularies, prereq and rank
  integrity, icon coverage, manifest coverage). Its constants are transcribed from the
  contract, not imported from `pipeline`; if it fails, the contract wins.
- The 1.60 client (Forever beta) is a modern client build: `ChrRaces` carries internal
  rows a player can never pick (`PlayableRaceBit` -1) that share a `Name_lang` with a
  real playable race — e.g. id 33 "Human", an unused "ThinHuman" body-type row with
  placeholder flavour text, alongside the real Human at id 1. `normalize_races` drops
  any row with `PlayableRaceBit` -1 before slugifying, so it can never collide with a
  real race in `curated.merge_curated`'s by-slug lookup. Classic Era's `ChrRaces` has no
  `PlayableRaceBit` column at all, and every one of its rows is kept, as before.
- **Closed:** the 1.60 client's `ItemSparse` has no `Resistances_*` or
  `StatModifier_bonusAmount_*` columns at all: armour and stat amounts are computed
  client-side from curve tables instead. `TABLES` now carries all five —
  `ItemArmorTotal`, `ItemArmorQuality`, `ItemArmorShield`, `ArmorLocation`,
  `RandPropPoints` — as `OPTIONAL_TABLES` (a future product that truly lacks them
  degrades to the pre-curve behaviour below rather than aborting the fetch).
  `pipeline/normalize/item_curves.py` resolves the same numbers the client itself
  would show:
  - `armour = ItemArmorTotal[ilvl][type] × ItemArmorQuality[ilvl][quality] ×
    ArmorLocation[slot][type]`, or `ItemArmorShield[ilvl][quality]` for a shield (no
    location term). A robe (`InventoryType` 20) has no row of its own in
    `ArmorLocation`; the client scores it the same as a chest (5).
  - `stat amount = RandPropPoints[ilvl][quality-column][slot group] ×
    StatPercentEditor_<n> / 10000`, where quality 2/3/4 map to RandPropPoints'
    `Good`/`Superior`/`Epic` columns and quality 5 (legendary, which has no column of
    its own) reuses `Epic`. `slot group` is `InventoryType` mapped to one of
    RandPropPoints' 5 budget buckets (`STAT_BUDGET_GROUP_BY_INVENTORY_TYPE`) — major
    armour pieces and 2H weapons in group 0, mid armour pieces and trinkets in 1,
    jewelry/cloak/held-offhand in 2, 1H weapons in 3, ranged in 4.
  - Both formulas were verified against build 1.60.1.69893's own tables and 2,830
    items whose id, name, item level and quality are unchanged from
    `builds/1.15.9.69722`: armour matched exactly on 2,197 of 2,200 real armour
    pieces (the 3 misses are synthetic QA-named test rows, e.g. "90 Green Warrior
    Gauntlets", not player gear), and stat amounts matched exactly on 1,357 of 1,364
    items whose stat *keys* are also unchanged (99.5%; some 1.60 items were
    re-itemized with different stats than their Era counterpart, which is expected
    and outside what this cross-check measures).
  - `_row_has_literal_amounts` (checking for `Resistances_0`) decides per row
    whether a build states amounts literally (Era) or needs the curve (1.60); an Era
    row's output is unaffected by curves being available.
  - Consequence: build 1.60.1.69893's `items/` went from 3,616 rows (all weapons,
    349–682 per class) to 23,669 rows (1,740–3,710 per class), 4,729 unique item
    ids, of which 15,297 (class-duplicated) rows carry nonzero armour. See the
    item-curves work's own report for the full before/after and a five-item
    hand-check.
  - What is still not curve-resolved: weapon damage, which `pipeline/simdb/weapons.py`
    now resolves for `simdb.bin` from the `ItemDamage*` curves but which
    `items/<class-slug>.json` still does not carry, so `_has_gear_value`'s weapon
    exemption is still needed and unchanged, and any stat whose
    `StatModifier_bonusStat_*` id is not in `STAT_BY_MODIFIER_ID` (unchanged behaviour:
    `ItemDataError`, not a guess).
- `ItemRandomSuffix` 404s on build 1.60.1.69893 and `JournalInstance` 404s on both
  Classic-lineage products, so neither random suffixes nor the Dungeon Journal comes
  from the client: `suffixes.json` and `dungeons.json` have different answers to that.
  Suffixes come from the engine fork's own database, which has them; `dungeons.json`
  stays empty, and `loot.json` gets its dungeon and raid list from `Map.InstanceType`
  instead.
- The fork's item database is Classic Era's. Only 2,811 of its 7,553 item ids exist in
  build 1.60.1.69893's `ItemSparse`, and 1,809 of the ids its sources name are absent
  from the build's item table — Forever has re-itemised the raid tier and neither
  database states a source for the replacements. Contract 10.4 has `loot.json` list
  only items the build has, so those are left out and counted: Molten Core keeps 10 of
  139, Zul'Gurub 2 of 98, and Onyxia's Lair 0 of 16. `curated/loot/` is where a sourced
  Forever fact goes when one exists, and `forever-raid-phases.json` carries the gap
  per raid.
- 864 of the fork database's source entries have no kind in contract 6.1 — 501 plain
  vendors (the 266 rank sets among them are covered by the `pvp` kind, read off the
  client's `RequiredPVPRank`) and 363 open-world drops from NPCs the fork does not
  name — and are dropped rather than guessed into a kind.
- **classic-db-only items and `client_unconfirmed`** (catalogue-universe lane,
  2026-09-30): `items/<class-slug>.json` also carries the real 1.12 gear neither the
  client's `ItemSparse` (shipped or hotfix-merged) nor wowhead's Forever gear-planner
  scrape name at all — Hand of Justice, Devilsaur Eye and about 1,500 more on build
  1.60.1.70009 — with `stats_source`/`required_level_source: "classic-db"` and
  `client_unconfirmed: true` on the rows the client's own tables do not back
  (`pipeline/classicdb_items.py`). The beta box's hotfix cache promotes a row to ordinary
  client stats the next time the client sees the item and the hotfix cache is refreshed
  and re-merged.
  - **What clears the flag** (client_unconfirmed lane, 2026-11-05,
    `pipeline/client_evidence.py`): the client's `Item` table states the row's class,
    subclass and inventory type, its item effects name no spell classic-db's row lacks,
    and every 1.12 proc or use spell is still among them. On 1.60.1.70790 that clears
    1,250 of 1,354; the rest are Forever reworks (84), another kind of item (15) or not in
    the `Item` table (5). A cleared row keeps `stats_source: "classic-db"`: the item is in
    Forever, but its numbers are still 1.12's, and about one in six such rows differs once
    Forever's own numbers are known. So the ranker holds it to the doubt margin
    (`sim/cmd/raid-bis/confirmed.go`) and the site keeps its "1.12 stats" tag. See
    `design/reviews/2026-11-05-client-unconfirmed.md`.
  - **Effect text and structured stats come from classic-db's own `spell_template`
    first** (classicdb-fidelity lane, 2026-09-30), not the Forever client's `Spell.csv`:
    1.12 spell ids are not stable across clients (Devilsaur Eye's own spell 24352,
    "Devilsaur Fury", collides with an unrelated modern spell "Devilsaur Glare" that
    Roots the target). `raw/classicdb/item_template.json` now also carries a `spells`
    array — every `spell_template` row an item's `spellid_<n>` references (plus one
    `EffectTriggerSpell` hop, for a "chance on hit" trinket's own nested grant, e.g.
    Hand of Justice's extra-attack spell) — and `pipeline.classicdb_items.effect_text`/
    `equip_stats` render a row's text and `stats` from those structured aura effects
    directly; the client's own text is only used as a fallback when classic-db's aura
    is not one this module classifies AND the client's spell shares classic-db's own
    name. `GearItem.stats` only ever gains a stat from a `spelltrigger` 1 (on-equip)
    spell — a "chance on hit"/"use" spell's aura (Destiny's own +200 Strength proc,
    Devilsaur Eye's +150 Attack Power/+2% hit use effect) is described in
    `effect_text` but never folded into the static `stats` a ranker scores.
  - **`icon_source`** (`"client"`/`"fork"`/`"wowhead"`) now records, per row, which of
    `pipeline.icons.resolve_icon_name`'s three routes actually supplied `icon` — the
    same fallback chain a client row's placeholder icon already used, now recorded
    instead of only counted in the build log.
  - **`weapon_type`** (classicdb-fidelity lane, 2026-09-30) carries the planner's
    weapon-type vocabulary (`wand`/`bow`/`gun`/`crossbow`/`thrown` for a `ranged` row;
    `axe`/`mace`/`polearm`/`sword`/`staff`/`fist`/`dagger` for a `main_hand`/`off_hand`
    one; `pipeline.normalize.gear.WEAPON_TYPE_BY_SUBCLASS`) on every weapon row, client
    and classic-db alike, so a ranged weapon's real subclass — not just its slot — is
    on the row. `null` for a non-weapon row.
  - **`bonding`** and **`armor_type`** (spec C6, published by the paperdoll lane,
    2026-10-31) are the contract's words (`api/openapi.yaml` `Item`,
    `docs/contracts/app-v1.md`) for the tooltip's bind line and armour word. `bonding` is
    the client's own `ItemSparse.Bonding` as `pickup`/`equip`/`use`/`quest`
    (`pipeline.normalize.gear.bonding_for`); only a client row of a build whose ItemSparse
    has the column carries one, and no binding, a classic-db row and a wowhead row are
    `null`, because neither source states one. `armor_type` is `cloth`/`leather`/`mail`/
    `plate`/`shield` from `Item.ClassID` 4's `SubclassID` (`armor_type_for`), on client,
    classic-db and wowhead rows alike; `null` for a cloak (the contract names none), a
    neck, a ring, a trinket, a weapon and a relic.

## What the beta client changed about the talents

`diffs/wowhead-2026-09-14__1.60.1.69893.json` compares the pre-beta Wowhead
snapshot the planner was built on against the trees read out of the beta
client. Across all 27 trees: **1 talent added** (Hunter, Marksmanship:
Improved Serpent Sting), **2 removed** (Druid Balance: Balance of Nature;
Warrior Protection: Vitality), **2 renamed in place** (Rogue Combat: Restless
Blades is Flawless Execution; Warlock Affliction: Drain Hope is Wrack), **4
moved** (Shaman Restoration swaps Tidal Mastery and Totemic Focus; Warrior
Protection moves Bastion and Focused Rage), **0 rank caps changed**, and **1
prerequisite dropped** (Druid Balance: Nature's Majesty no longer requires
Nature's Splendor, which broke the pair's two-way link).

The snapshot stays committed as the record of what was believed before the
beta. Nothing in the pipeline reads it to build the active site's trees any
more; `python -m pipeline forever-talents` still regenerates the frozen
`forever-prebeta` build, which exists only so links shared against it keep
opening.

Regenerate the diff file with:

```bash
uv run python -m pipeline wowhead-diff --build 1.60.1.69893
```

## Re-emitting the Era build: four gaps this task found and fixed

Regenerating `builds/1.15.9.69722` for Task 6 (the first time this worktree
had ever fetched Era's raw tables, since they are git-ignored) surfaced four
pre-existing gaps unrelated to talent trees, all now fixed:

- `pipeline/normalize/item_curves.py`'s `load_item_curves` read only
  `RandPropPoints`' `GoodF_0`-style float columns; Era's own `RandPropPoints`
  has no `F` columns at all (only the integer `Good_0` style), so normalizing
  Era crashed with `KeyError: 'GoodF_0'`. Now it prefers the float column
  where the row has it and falls back to the integer column where it does
  not — both hold the same values on build 1.60.1.69893 where both are
  present.
- `pipeline/spelltext.py`'s `_base_points` preferred `EffectBasePointsF`
  whenever the column merely *existed*, which is true for both builds'
  `SpellEffect` tables — but only build 1.60.1.69893 ever populates it; Era's
  copy is uniformly `"0"` padding, so every Era description's numbers were
  silently zeroed (e.g. "Reduces the cost of your Heroic Strike ability by 1
  rage point" became "by 0 rage point"). Confirmed against
  every row of both builds' `SpellEffect` tables: Era's `EffectBasePoints`
  (int) is always populated and its `EffectBasePointsF` always `"0"`; build
  1.60.1.69893's `EffectBasePoints` is always empty and `EffectBasePointsF`
  always carries the real value. The function now prefers the integer column
  when present and falls back to the float column only when it is not.
- `pipeline/normalize/gear.py`'s level-60 armour sanity cap (2,000) rejected
  item 13375, "Crest of Retribution" — a real rare shield (`RequiredLevel`
  55) with 2,057 armour that was in the originally-committed Era build but
  had never been re-checked against the cap since it was added. Raised to
  2,100.
- `pipeline/forever.py`'s manifest digests for `forever-prebeta` were
  computed before `_repoint_to_placeholder` rewrote some of the very files
  being digested, so the manifest recorded stale digests for those files.
  The digest loop is now a shared `_file_digests` helper, called once after
  the repoint step.

These four are unrelated to each other and to the reader switch; each is
documented in its own right in the fix commit that made it and in
`.superpowers/sdd/2026-09-17-forever-trees/task-6-report.md`'s "Deviation 2".

`data/curated/races.json` and `combos.json` now name the beta client's two
real Skyborne rows (`high-order-skyborne` id 95, `windshaper-skyborne` id
96) rather than the retired placeholder; Classic Era's own `ChrRaces` has no
Skyborne row at all, so merging the curated files onto Era's races raises
`CuratedError` by design (see `tests/test_curated.py`'s `real_merged`
docstring — Era's committed `classes.json`/`races.json`/`combos.json` are a
frozen historical artifact now that Skyborne is real client data rather than
a placeholder, and are validated against the beta build instead). Task 6
does not touch curated data, so re-emitting Era for this task only
regenerated `talents.json`, `talents/*.json` and `manifest.json` — the three
outputs Task 6's reader switch actually changes — leaving
`classes.json`/`races.json`/`combos.json`/`items.json`/`items/`/`sets.json`/
`zones.json`/`dungeons.json`/`spells.json` untouched on disk. `manifest.json`
also picked up the correct hash for `classes.json` and `races.json`, which
the previously-committed manifest had recorded incorrectly (stale from
before those files were last regenerated) — `pipeline.manifest.verify` now
returns `[]` for the Era build, which it would not have before this task.
