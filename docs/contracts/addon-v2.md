# Forever Sixty addon v2: shared wire contracts

Date: 2026-10-11. Branch: `addon/v2-foundation`.
Spec: `docs/superpowers/specs/2026-10-11-addon-v2-design.md` (sections 4, 6 and 9).

Five contracts, each stated once, here. Every lane of the addon v2 programme codes against these
blocks and not against another lane's code. If a lane needs a field that is not here, it changes
this file first, in its own commit, and says so in the lane report.

Reading order: contract 1 is what ships inside the addon. Contract 2 is what players' addons say
to each other. Contracts 3 and 4 are the private two-way file exchange with the companion app.
Contract 5 is the public nightly data file.

## Rules that apply to every contract

- **Versioning.** Each contract carries its own version number in its first field, and a reader
  that meets a version it does not know ignores the whole thing silently and shows nothing in
  its place (spec 2.2: a surface with nothing to say is absent). A writer only ever adds fields
  inside a version; it bumps the version to remove or change one.
- **Names already in use stay.** The existing inbox messages (`api/internal/addon/messages.go`,
  `companion/internal/addon/addon.go`) and the existing nightly reader
  (`addon/ForeverSixty/Ratings.lua`) fix some field names. Where a block below keeps one, it
  keeps it unchanged. Where a field is new, or replaces an older one, the contract's
  versioning note says so.
- **Player-visible text is already plain.** Any string a player will read (`buildName`, `name`,
  `source`, `biggest_loss`, `consumables_missed`, `item_name`, `guild_name`, and the like) is
  written by its producer as plain words ready to show: no spell or item ids, no build numbers,
  no internal codes. The addon shows it as given and never composes a sentence from a code.
  Dates travel as ISO `YYYY-MM-DD` and the addon shows them as "as of 4 Nov". Numbers on screen
  always come from the one function that owns them (spec 2.1). The words "data addon" and
  "companion" never appear in player copy without a four-word explanation beside them.
- **Ids are for machines.** `item_id`, `spellId`, `npcId`, `lootId` and the keys of
  `encounterNeeds`, `abilityLevels`, `bisNames`, `bisDps` and `loot_values` items are lookup keys
  only. They are never printed.
- **No network call from the addon.** Everything below travels in shipped data, in the client's
  addon-message channels, or in saved-variable files the companion reads and writes.

---

## 1. `Data.lua` additions

**Who writes, who reads, how versioned.** Lane L1 writes it: the nightly pipeline (`python -m
pipeline addon-data`) regenerates `Data.lua`, which is committed, and `--check` is the drift
gate. Lane L2 reads it through `ns.Data`. The file is keyed by the client build id in `build`,
so a new client patch means a new generated file; the addon compares `build` to the running
client and says "data is for an older patch" when they differ (the build id itself is never
shown). The existing keys (`classes`, `weights`, `rotations`, `bis`) keep their current shapes
and names; the keys marked NEW are added in this version, and an addon that does not know a NEW
key simply never reads it.

```lua
ns.Data = {
  build = "1.60.1.70291",
  classes = { ... },            -- unchanged
  weights = { ... },            -- unchanged
  -- NEW: DPS (or HPS for healers) per 1.0 of the spec's reference stat, from the site's sim,
  -- per leveling band, with the DPS one more point of weapon DPS is worth
  dpsPerPoint = {
    ["warrior-arms"] = {
      [20] = { reference = "attack_power", dps = 0.0385, weaponDps = 0.5432 },  -- 20 ... 60
      [60] = { reference = "attack_power", dps = 0.1291, weaponDps = 2.3425,
        -- a melee attack-power spec whose class picks both hand types (warrior Arms and Fury,
        -- hunter Survival): each hand type's own terms, the gap and the weapons measured with
        hands = { twoHand = 2.3425, mainHand = 1.8242, offHand = 0.3564, gap = 41.9619,
          refs = { twoHand = { weapon_dps = 59.43 }, mainHand = { weapon_dps = 45.71, crit = 14,
            hit = 10 }, offHand = { weapon_dps = 45.59 } } } },
      ...,
      -- the level-60 raid figure, kept for the current reader (to go once it reads by band)
      reference = "attack_power", dps = 0.2222, healing = false, weaponDps = 3.1536,
    }, ...
  },
  -- NEW: default builds per spec, as the codec's own triples (tab, tier, column), 1-based
  -- The addon loads defaultBuilds[<spec>].leveling on first login when no build is saved for the
  -- character (raid at 60), and marks it default = true so the build dialog can say
  -- "Using the default Arms leveling build".
  defaultBuilds = {
    ["warrior-arms"] = {
      leveling = { name = "Arms leveling", why = "The level 60 build puts ...", order = { {1,1,1}, ... } },  -- 51 triples
      raid     = { name = "Arms raid",     why = "The raid build drops ...",     order = { ... } },
    }, ...
  },
  -- NEW (2026-11-13): the client icon that stands for each spec, the one the site's planner draws
  specIcons = { ["warrior-arms"] = "ability_warrior_savageblow", ... },
  -- NEW: per BiS pick, the drop chance and two alternatives (addonbis renders these beside each pick)
  --   bis[spec][band][faction][slot] = { item_id, kind, source, chance = 0.14 | nil,
  --                                      alternatives = { { item_id, kind, source }, { ... } } }
  -- NEW: the display name of every item that is a BiS pick or an alternative in any band, and the
  -- weapon damage per second of the weapons among them, each stored once per item id
  bisNames = { [6631] = "Living Root", ... },
  bisDps = { [6631] = 21.2, ... },
  -- NEW: what each raid encounter needs, for the ready-check coverage list, and (2026-11-13) the
  -- item it asks each player to carry and the consumable kinds it asks for, for the hub's prep
  encounterNeeds = { [<npcId>] = { buffs = { 1126, ... }, debuffs = { 7386, ... }, resist = "fire" | nil,
                                   item = 15138 | nil, consumables = { "fire_protection" } | nil } },
  -- NEW (2026-11-13): the consumables a raid counts, item id -> kind
  consumables = { [13510] = "flask", [13931] = "food", [13457] = "fire_protection", ... },
  -- NEW: the level each rotation ability is learned, so the rotation region can say "at level N"
  abilityLevels = { [<spellId>] = 24, ... },
  rotations = { ... }, bis = { ... },        -- unchanged shapes plus the fields above
}
```

Notes for the reader:

- `dpsPerPoint` is per spec slug and band: `dpsPerPoint[spec][band]` is `{ reference, dps,
  weaponDps }` for the BiS bands 20, 30, 40, 50 and 60. Read the band with the same rule as the
  BiS table (`Gear.bandFor`: the highest band at or below the level, so 20 serves levels 20-29);
  below level 20 read band 20, never the spec-level figure.
  A band's figures are measured by the sim on that band's own character: the band's BiS set,
  the guide's leveling build, at the middle of the band's levels (25 for band 20, 60 for 60). They
  differ from the level-60 figure by far more than 25 percent (Arms: 0.0385 DPS per attack
  power at band 20 against 0.2222 at 60), so a level-60 figure must not be applied to a
  leveling character. `dps` is DPS per 1.0 of `reference`. `weaponDps` is the measured DPS one
  more point of the swung weapon's own damage per second is worth (the main hand; the ranged
  weapon when `reference` is `ranged_attack_power`): a weapon's DPS delta is multiplied by it
  directly, never converted to attack power first. It prices only the slot it was measured
  on: the main hand, or the ranged slot for a `ranged_attack_power` spec. A hunter's melee
  weapon has no weapon term; the off hand has one only through `hands`. It is 0 for a spec that does not swing its weapon
  (casters, healers, feral druids). A band the sim could not measure beyond its own error
  has no key.
  A band's optional `hands` price the two hand types apart, for a melee `attack_power` spec
  whose class picks a two-hander and a pair at that band: `twoHand` is DPS per +1 weapon DPS of
  a two-hander, `mainHand` and `offHand` of a pair's two hands, each measured on the band
  character holding that hand type (the class's own band picks, `refs`, in the addon's stat
  names). `gap` is the two-hand character's DPS minus the pair's. A swap from one hand type to
  the other is the gap plus each side's score against its own reference weapon, so the addon
  values the reference weapons' stats exactly as it values the items compared.
  The spec-level `reference`, `dps`, `healing` and `weaponDps` are the level-60 raid
  character's figures; `healing = true` means the numbers are healing per second and the addon
  says "healing" instead of "damage". A spec with no entry (tanks) shows no DPS wording at all.
- `defaultBuilds` order lists are the 51 point spends in learning order, one `{tab, tier,
  column}` triple per point, 1-based, exactly what `Codec` encodes. The saved copy of a default
  carries `default = true`; the first time the player saves, imports or is pushed a build for
  that character the flag is dropped. Both builds end on the spec guide's own codes (`build:` and
  `raidBuild:`, the level 60 build when the guide has one build); `why` is the guide's own line
  for that build, its frontmatter `buildWhy:` or `raidBuildWhy:` of 64 characters or fewer
  (`sim/leveling.GuideBuildWhy`), and
  `data/tests/test_addondata.py` fails when either disagrees with the guide.
- `specIcons[spec]` is an icon file name under `Interface\Icons`, from
  `pipeline.specs.spec_icons`, the rule the site's `specs.ts` is generated from.
- `chance` is a fraction (0.14 is 14 percent) or nil when the pick is not a drop. `source` is
  the plain name a player knows ("Lucifron", "Blackrock Depths", "Tailoring"), never an id.
- A rare spawn's drop (a creature that is not there on every run: Ironspine, Swiftmane) is
  never a pick or an alternative while something from another source fills the slot at the
  band, slot by slot. A paired slot (the two rings, the two trinkets, a dual-wielder's two
  weapons) is filled by something else only when two other items can fill the pair; an item
  that adds nothing to the spec (a score of 0) fills nothing. Where nothing else does, it
  stays, and its `source` ends " (rare)" ("Scarlet Monastery: Ironspine (rare)", "Swiftmane
  (rare)"). An item that also drops elsewhere is sourced there, unless that is only a
  zone-wide drop, which is never a source. Whether a creature is a rare spawn comes from the
  pinned classic-db dump: a rare or rare-elite creature with a pooled spawn, or with a spawn
  in the open world.
- A trash drop that several creatures of one instance share, none at a stated rate, is
  sourced by the instance alone ("Gnomeregan"), with no creature and no `chance`.
- Physical encoding of a bis pick: on disk, `Data.lua` stores each pick as one packed string,
  not as a table, so the loaded data stays inside the addon's 2 MB idle memory budget. The
  fields are joined by `|` in this order:
  `item_id|kind|source|chance|alt1_id|alt1_kind|alt1_source|alt2_id|alt2_kind|alt2_source`.
  `kind` is the one-letter source code. `chance` is a plain number, or empty when it is nil. A
  missing field is empty, so the positions never shift. Trailing empty fields are trimmed, and
  `source` never contains `|`. Readers never split the string themselves:
  `Gear.pick(spec, band, faction, slot)` returns the logical table shown above,
  `{ item_id, kind, source, chance, alternatives = { { item_id, kind, source }, ... } }`, and
  `Gear.decodePick(packed)` decodes a single string. Positions 1-3 of that table also hold
  the id, the kind and the source.
- `bisNames` and `bisDps` sit beside `bis` and do not change it: the packed pick string keeps
  exactly the fields above. Look a pick's or an alternative's name up by its `item_id` in
  `bisNames`, so the tooltip can name it before the client's item cache has the item. Every id
  that appears in `bis` has a name there. The name is the item's display name from the build's
  `items.json`; it never contains `|` (a `|` would be written as `/`).
  `bisDps[item_id]` is the weapon's own damage per second, rounded to one decimal. It is the
  same figure the BiS ranker ranks weapons on (the `dps` of the build's `items/<class>.json`).
  An item that is not a weapon has no `bisDps` entry.
- No BiS pick or alternative is an item the build's `items.json` marks `client_unconfirmed`
  (the client may never resolve such an id). The BiS ranker drops such items before it ranks,
  so every pick, alternative and drop chance is the ranker's own. As a safety net for a bis
  file ranked before that rule, the pipeline passes over any such candidate it still finds
  (its audit line counts them, and reads `skipped 0` for a regenerated build) and takes the
  next one in the ranker's order that the band's own rules allow: never the same item as the
  paired slot (the two rings, the two trinkets, the two hands), never an off hand under a
  two-handed main hand, and never a two-hander in the main hand while the off hand has a pick,
  unless that two-hander is the only confirmed main hand left, in which case it is taken and
  the off hand empties, as the ranker does. A promoted pick carries its `chance` only when the
  loot data states one for it at its own source. A slot with no allowed confirmed candidate
  has no pick, just like a slot the ranker found nothing for. The "new at <band>" ids are
  worked out from these final picks: a pick is new at a band when it differs from the same
  slot's pick at the band before (every pick of a spec's first band is new).
- `encounterNeeds` ids are spell ids for buffs and debuffs and are used only to check the raid's
  auras; the coverage list shows spell names from the client. `resist` is a school name or nil.
  `item` (added 2026-11-13) is the item id a fight asks each player to carry (Nefarian: the
  Onyxia Scale Cloak against Shadow Flame), shown by the client's own item name; `consumables`
  are kinds of the `consumables` table below the fight asks for (Onyxia and Ragnaros:
  `"fire_protection"`). Both are absent for a boss with none. Source:
  `data/curated/encounter_needs.json` through `pipeline.encounters`, which refuses an item the
  build's items.json does not carry and a kind the catalogue does not know.
- `consumables` (added 2026-11-13) is item id -> kind for every consumable a raid counts:
  `"flask"`, `"elixir"` and `"food"` (the site's raid-prep catalogue, the same list
  `api/internal/guilds/raid_prep_catalogue.go` copies and a guilds test pins) and the protection
  potions by school (`"fire_protection"`, `"frost_protection"`, `"nature_protection"`,
  `"shadow_protection"`, `"arcane_protection"`). Source: `data/curated/raid-supplies.json`
  through `pipeline.raid_supplies`, every id and name checked against the build's
  simconsumes.json. The ids are lookup keys, never printed; the addon names an item from the
  client. The snapshot! v2 supplies field (contract 2) counts the bags by these kinds.

---

## 2. FS1 addon-message protocol

**Who writes, who reads, how versioned.** Lane L2 implements the encode, decode and rate
limiting in `Comms` (pure functions, tested with busted); Lanes L4 and L5 send and receive
through it. The prefix is `FS1` and the first payload field is the protocol version `v`, so a
message from a future version (`v` other than 1) is dropped silently and never shown as an
error. No message ever causes an action on the recipient's behalf: `push` queues a build the
player may use, `loot!` is shown to the master looter, nothing is applied automatically.

```
prefix "FS1"; payload = "<v>|<type>|<fields...>", fields "|"-separated, values URL-safe (no "|", "\n")
v = 1
hello     | level | specSlug | gearGap(int) | buildName | scoreDate(YYYY-MM-DD or "-") [ | addonVersion ]   (optional, added 2026-11-15)
share     | buildCode
push      | buildCode | buildName           (sender must be guild rank index <= 1 or raid leader; receivers verify with GetGuildInfo / UnitIsGroupLeader)
loot?     | itemId | lootId
loot!     | lootId | value(float, DPS or score) | unit("dps"|"score") | currentItemId | planned(0|1)
snapshot? | (no fields)
snapshot! | same fields as hello [ | addonVersion | attuned | encounterItems | supplies ]   (v2, optional, added 2026-11-13)
```
Channels: GUILD for hello/share/push/snapshot; RAID or PARTY for loot and snapshot. Rate: at most one `hello` per 60 s per sender; `loot!` only in reply to a `loot?` seen in the last 30 s.

Notes for the reader:

- "Values URL-safe" means a sender percent-encodes `|`, `\n` and `%` in `buildName` and
  `buildCode` and a receiver decodes them. A message is one client addon message, so a
  `buildName` that would push it past the client's 255-byte limit is shortened by the sender,
  never split across messages.
- `buildCode` in `share` and `push` is an FSB1 build code: the site's own `FSB1:` form that
  `Codec.decodeFSB1` reads. It is never an FS1 export string (the character export of contract
  4). The `FS1` message prefix and the `FS1:` export-string prefix are unrelated names that
  happen to match.
- `snapshot?` and `snapshot!` go out on GUILD when the guild tab asks and on RAID or PARTY when
  the group panel asks. A receiver answers on the channel the question arrived on.
- `scoreDate` is the date of the sender's last Forever Score as `YYYY-MM-DD`, or `-` for none.
  The receiver shows it as "as of 4 Nov".
- `push` is honoured only after the receiver has checked the sender's standing itself, with
  `GetGuildInfo` for the guild channel and `UnitIsGroupLeader` for raid. A failed check drops the
  message without a reply.
- `loot?` and `loot!` carry numbers computed by the one scoring function (spec 2.1). `unit`
  says which, and a `loot!` for a different `lootId` than the open request is ignored.
- **snapshot! v2** (added 2026-11-13, the hub's Officer readiness; spec
  `design/specs/2026-11-13-addon-hub.md` section 9). Four fields after the hello's, inside
  version 1, so a v1 reader keeps them unread and a v1 sender's five-field snapshot! still reads:
  `addonVersion` (the TOC `Version`, "2.0.46"), `attuned` (the site zone keys the player is
  attuned to, comma joined: `raid:onyxias-lair` when either Onyxia chain's last quest is done or
  the Drakefire Amulet is held), `encounterItems` (the item ids of contract 1's
  `encounterNeeds[*].item` the player wears or carries, comma joined) and `supplies` (the carried
  consumables counted by contract 1's kinds, `flask:2,elixir:6,food:20,fire_protection:5`,
  kinds in that order, none at 0). Each is `-` when the client could not read it (no quest or
  container API), never "none", and empty when it read nothing. The build followed is the
  hello's own `buildName`. A snapshot! goes only while "Share my build with my guild" is on, so
  a player who turned it off sends none of this. `Comms.readiness` reads the four; a receiver
  keeps a sender's last readiness through a later hello.
- **hello's addonVersion** (added 2026-11-15). One optional field after the hello's five, inside
  version 1: the TOC `Version` ("2.0.56"), as snapshot! v2 carries it. A receiver whose own version
  is older says one chat line a session that an update is out (`Comms.noticeNewerVersion`, which
  reads a snapshot!'s version the same way). A v1 reader keeps the field unread.

---

## 3. Companion inbox v2 (`ForeverSixtyInbox`)

**Who writes, who reads, how versioned.** Lane L6 (the API) emits the messages, Lane L7 (the
companion) renders them into `ForeverSixtyInbox.lua` every ten minutes, and Lanes L2, L4 and L5
read them. The file lives at `WTF/Account/<account>/SavedVariables/ForeverSixtyInbox.lua` and belongs
to the code-free `ForeverSixtyInbox` addon, whose TOC declares the `ForeverSixtyInbox` saved
variable (the client loads one saved-variables file per addon, named after it); the Forever Sixty
addon lists it in `## OptionalDeps` and reads the global. The file is a private, per-account exchange and is never shown to anyone else. The
top-level `format` field is new and is the version this contract keys on; an addon that reads a
`format` greater than it knows ignores the file and says so in one line in `/fs diag`. Each
message is selected by `type`; an unknown `type` is skipped, so a new message type never needs a
new format number.

```lua
ForeverSixtyInbox = {
  format = 2, generated_at = "2026-11-04T21:03:00Z",
  messages = {
    { type = "build",      character = "us/normal/obnoxious", name = "Arms raid", code = "FSB1:..." },
    { type = "upgrade",    character = ..., slot = "chest", item_id = 6627, item_name = ..., source = ..., delta = 4.2, unit = "dps" },
    { type = "weights",    character = ..., spec = "warrior-arms", weights = { {stat="attack_power", weight=1}, ... },
      caps = {"hit"}, dps_per_point = 0.42, generated_at = "2026-11-04T14:11:00Z", export_seen_at = "2026-11-04T14:03:00Z" },
    { type = "sim_result", character = ..., spec = ..., dps = 412.6, error = 3.1, generated_at = ..., slots = { {slot="chest", item_id=6627, delta=4.2}, ... } },
    { type = "last_raid",  character = ..., report_id = "r_...", date = "2026-12-09", zone = "Molten Core", zone_key = "Molten Core", bosses = { {name="Lucifron", percentile=71, biggest_loss="downtime", loss_seconds=18, deaths=0, consumables_missed={"flask"}, adherence=0.82}, ... } },
    { type = "loot_values", character = ..., raid = "Molten Core", items = { [17076] = { value = 6.3, unit = "dps", planned = true }, ... } },
    { type = "guild",      character = ..., guild_name = ..., claim_state = ..., pending_approvals = 2, rank = "officer" },
    { type = "ack",        character = ..., export_seen_at = "2026-11-04T14:03:00Z", sim_request_state = "done",
      requested_at = "2026-11-04T14:11:00Z" },
  },
}
```

Notes for the reader:

- **Versioning against the file the companion writes today.** Today's file
  (`companion/internal/addon/addon.go`, `RenderInbox`) writes `version = 2` (informational
  only, nothing reads it), `generated_at`, a top-level `builds` list of `{id, name, character,
  code}`, and `messages` of type `upgrade`, `weights` and `guild`. v2 keeps `generated_at`,
  `messages`, and the field names of `upgrade`, `weights` and `guild` unchanged. New in v2:
  the top-level `format`; the `build` message type (the same `character`, `name`, `code` as
  today's `builds` entries, which the companion keeps emitting alongside it until the addon
  reads only `build`); `unit` on `upgrade` (absent means `"dps"`); `dps_per_point` on
  `weights`; and the `sim_result`, `last_raid`, `loot_values` and `ack` types.
- `character` is the character key `region/ruleset/name-slug` (`"us/normal/obnoxious"`), the
  form the `upgrade`, `weights` and `guild` messages and the `builds` entries have always
  carried, and selects which logged character a message is for; the addon reads only the
  messages whose `character` names the one logged in, matched segment by segment, case-folded
  (`sameCharacter` in `Codec.lua` and `Follow.lua`). It is not `Name-Realm`: the site stores the
  ruleset a realm maps to, not the realm.
- **The API's body.** `GET /v1/addon/inbox` answers exactly the shape the companion writes:
  `{ format = 2, generated_at, builds, messages }`, `generated_at` an RFC 3339 time in UTC.
  `docs/contracts/fixtures/inbox-v2.json` is that body.
- `delta` is always the change for the character, in the message's `unit`; `unit` names what
  the number is measured in (`"dps"`, which for a healer means healing per second, the same
  meaning as `dpsPerPoint.healing` in contract 1). The addon prints the number from this field
  and never recomputes it.
- Which `unit` values each message may carry: `upgrade` and `loot_values` items carry `"dps"` or
  `"score"`; `sim_result` slots carry no `unit` field and are always `"dps"`.
- `last_raid.date` is `YYYY-MM-DD`, shown as "as of 9 Dec". `last_raid.zone` is the raid's name
  to print: the zone the log itself recorded, else the zone typed when the report was created.
  `last_raid.zone_key` is the client's instance name the log recorded (`"Molten Core"`,
  `"Onyxia's Lair"`), the key the addon's raid tables use (`RaidPrep.BOSSES`, `MeTab.RAID_BOSSES`,
  and through them `encounterNeeds`); a lookup key, never printed. Both are optional (added
  2026-11-13): `zone_key` is absent until a parse learns the log's zone, and both are absent when
  the report has neither; an older companion drops them. Without `zone` the addon falls back to
  the matching `loot_values.raid`, else the date alone. `biggest_loss` is a short plain
  phrase ("downtime", "standing in fire", "dead early") written by the API; the addon shows it
  as given. It is absent on a perfect card, where no component cost a point. `consumables_missed` entries are plain item names ("flask"), not ids.
  `adherence` is a fraction of the rotation followed (0.82 is 82 percent), to two decimals: of
  the player's own ability casts in the fight (not white hits, items and trinkets, racials,
  consumables, dispels, interrupts, taunts, resurrections, self-buffs such as seals, forms and
  totems, mounts, movement or utility, and not a pet's), the share that are abilities the
  spec's shipped rotation lists for the character's level band, at any rank; an ability the
  rotation lists always counts. The spec is the rated card's; the level is the one the site
  stores for the character when the fight is rated (the newer of the Battle.net import and
  the addon export, else 60), so a fight re-rated later uses the level of that day. It is
  optional: absent when the spec has no shipped rotation, when the player cast fewer than 10
  abilities, when the level could not be read, and for a fight rated before migration 0037.
  With 10 or more abilities and none listed it is 0, and is sent. It is shown, never scored.
  `percentile` is the fight card's own overall (0 to 100). `loss_seconds` is the downtime
  seconds when the loss is downtime, else the seconds the player lay dead, else 0.
  `consumables_missed` is a list even when empty. One `last_raid` per character, for its
  newest report that is neither private nor flagged with a rated fight in the last 14 days; none
  without one. A fight rated before migration 0036 has none of the stored facts a boss line
  shows and is left out of `last_raid` rather than shown as zeros.
- `weights.dps_per_point` is the DPS (healing per second for a healer) one point of the stat
  whose weight is exactly 1 is worth, from the data build's `dps-per-point.json` for the spec;
  absent for a spec that file has no entry for (the tanks), and absent when the run's
  weight-1 stat is not that file's `reference` stat (its points are not the file's points).
- **Which weights, and from when.** An in-game sim request ("Sim me", contract 4) queues one
  server run that answers with both DPS and stat weights (the spec's own weight stats against
  its reference stat, the set the website's weights page starts from). There is one `weights`
  message per character. It comes from that character's newest finished in-game run. A
  character with no finished in-game run gets the account's newest stat-weights run from the
  website instead, sent only when that run names one of the account's synced characters (a
  weights message is never unaddressed); there is at most one such message per account.
  `weights.generated_at` is when the run that made these weights was queued, an RFC 3339 time
  in UTC. `weights.export_seen_at` is the export the run was made on: the same value the `ack`
  carried for that export when the request arrived, so the addon can tell whether the weights
  in use came from the copy the site has now. It is absent for a website run, and for an
  in-game request the site recorded no export for. The same run's `sim_result` carries its DPS
  and error: those of the sweep's baseline sim, the character as it is.
- `sim_result.slots` carries per-slot deltas only when the run had per-item figures (a Top
  Gear run); for the run an in-game request queues, which has no per-item figures, it is an
  empty list, and the addon prices a slot itself from `weights` (`dps_per_point` times the
  weight delta). `dps` and `error` are always present, `error = 0` included.
- `loot_values.items` is keyed by item id (a lookup key, never printed). `planned = true` means
  the piece is on the character's plan. One `loot_values` per character with a `last_raid`, for
  the raid whose name matches that report's zone (case, spaces and punctuation ignored); none
  when no raid matches. `value` is the item's stat-line score less what the character wears in
  that slot, in `"dps"` (score times `dps_per_point`) when the spec has one and the weights are in its
  reference stat's points, else `"score"`; an off-hand item is left out while the character
  wears a two-hander, and a two-hander is weighed against both hands together;
  `planned` is true for the spec's level-60 best-in-slot pick.
- `ack.export_seen_at` is when the site last received an upload for the character, an RFC 3339
  time in UTC, whether or not the export had changed since the one before (a re-upload of the
  same export moves it); `ack.export_changed_at` is when the export text last changed, so the
  addon can tell "the site saw it again" from "the site has something new" (optional; the
  addon ignores it when absent); the build dialog shows it as an age, "Site has your save from 1 h 35 min ago" (older than the addon's own save it adds "Yours is newer: log out to send it."; with no ack at all it reads "Not sent to the site yet · log out to send"). `ack` is sent only
  to an account with a companion paired. Its optional `sim_request_state` is what became of
  the character's newest in-game sim request: `"queued"` (a run started), `"needs_premium"`
  (server sims are a premium feature), `"duplicate"` (another request started a run within
  the hour; a run that failed does not count, so the player can ask again at once),
  `"invalid"` (the request could not be simmed), `"done"` (its run finished, so its `weights`
  and `sim_result` are in this inbox) or `"failed"` (its run stopped with an error); absent
  when the character never asked. `done` and `failed` are read from the run itself and replace
  the stored state once the run ends. The addon ignores a state it does not know.
  `ack.requested_at` is when the site received that newest request, an RFC 3339 time in UTC,
  absent when the character never asked. The player's own wall time for the request stays in
  the outbox (contract 4) and is not sent back. For the request whose run made the weights in
  use, `requested_at` equals `weights.generated_at`; a later `requested_at` means a newer
  request has arrived since, and `sim_request_state` says what became of it.

- **`raid_assignment`** (added 2026-11-06, guild raid assignments): one message per slot the
  character holds in its next raid (the earliest planned or locked raid not yet over in which
  an officer put it in a slot and it is still signed In, Late or Bench). It is flat, strings
  and numbers only, so the companion carries it through as a type it does not know and needs
  no release: `raid_id`, `raid` (the zone's name), `title`, `starts_at` (RFC 3339 UTC),
  `encounter` (the boss), `slot` (the template key, `"main_tank"`), `label` ("Main tank"),
  `warning` (the raid warning tag, "MT"), `purpose` (one line: what the slot does) and `with`
  (the slot's other names, comma joined; absent when the character holds it alone).
  `docs/contracts/fixtures/inbox-raid-assignment.json` is one such message; the API, the
  companion and the addon each pin it. None is sent when the character holds no slot.

- **`raid_signup`** (added 2026-11-08, the addon panel's Tonight answer; spec
  `design/specs/2026-11-08-addon-ux.md` §4.3): one message per raid of the character's guild
  that is planned or locked, not over, and starts within the next 7 days, whether or not the
  character answered. Flat, strings and numbers only, so the companion carries it through as a
  type it does not know: `raid_id`, `raid` (the zone's name), `title`, `starts_at` (RFC 3339
  UTC), `answer` (`"in"`, `"late"`, `"bench"`, `"out"`, or `"none"` when the character has no
  sign-up row), `role` (`"tank"`, `"healer"`, `"dps"`: the stored row's; absent with no row),
  `late_minutes` (15, 30 or 60; only with `"late"` and only when the answer said) and
  `answered_at` (the row's `updated_at`, RFC 3339 UTC; absent with no row).
  `docs/contracts/fixtures/inbox-raid-signup.json` is one such message. None is sent for a
  character with no guild or no raid in the window.
- **`own_score`** (added 2026-11-08, a player hiding their Forever Score): the character's own
  record, sent only to its owner, so a player who hid the score (contract 4 `export.score_visible`
  false) still sees it although the nightly Data addon (contract 5) leaves them out. Flat:
  `score`, `tier` (`"common"` ... `"legendary"`), `as_of` (`YYYY-MM-DD`), `fights`, and the five
  parts `gear`, `experience`, `parses`, `attendance`, `discipline` (each a number, absent when the
  record has none). Sent for every character of an account with a record, hidden or not; the
  addon reads it only when the Data addon has nothing for the character itself.
- **`support_thanks`** (added 2026-12-06, guild support): one per new support, addressed to the
  supporting character, sent for 7 days after the support starts. Flat: `support_id`,
  `guild_name`, `boosts`. The addon posts one guild-chat line per `support_id` from that character
  ("{name} is now supporting the guild on Forever Sixty") and remembers the id, so a message
  delivered again is never posted twice.
- **`support_roster`** (added 2026-12-06, guild support): per character in a guild with a support
  level or counted supporters. Flat: `guild_name`, `level` (0 to 3), `supporters` (the counted
  supporters' character names, comma separated, most boosts first). The player tooltip shows a
  "Supporter" line for a listed name.
- **`raid_roster`** (added 2026-11-13, the hub's Guild Sign-ups and Officer roster; spec
  `design/specs/2026-11-13-addon-hub.md` section 9): one message per raid that `raid_signup`
  lists (planned or locked, not over, starting within 7 days), for each of the account's
  characters verified in the raid's guild. `raid_id`, `raid`, `title` and `starts_at` as on
  `raid_signup`; `size` (the zone's, absent when unsourced); `signups` = `{ in, late, bench, out,
  none }`, the answers one per account (the raid page's own counting, an account's best place)
  and `none` the guild's verified accounts with no answer; `roles`, the four roster groups
  `tank`, `healer`, `melee`, `ranged` in that order, each `{ role, coming, late, wanted }` with
  `coming` its Going rows (the shared role rule: the four add up to in, never late), `late` its
  Late rows (shown beside the group as `{n} late`, shared.raid.roleLate) and `wanted` the raid's comp
  target (the officer's own, else the zone default; absent for a zone with none); `jobs` =
  `{ held, total }`, the raid leader's job places held of how many. **Names go to officers
  only**: when the account holds the site's verified officer or leader rank in the guild (the
  rank the raid page's officer views read), the message also carries `members`, each sign-up
  row and each verified character whose account has not answered, `{ name, class, answer, role }`
  (`answer` in, late, bench, out or none; `class` the site's lowercase slug; `role` the roster
  group), and `assignments`, each job `{ encounter, label, count, holders }` (`holders` the
  names in it, an empty list when open). Everyone else gets the counts alone. The message is
  nested, so the companion renders it as a type it knows (a companion from before 2026-11-13
  skips it and says so in its log). `docs/contracts/fixtures/inbox-raid-roster.json` is an
  officer's message (made-up names); the API, the companion and the addon (`Codec.raidRosters`)
  each pin it.
- **`accepts`** (top level, added 2026-11-08): a list of the outbox entry names the companion
  uploads beyond `export`, `sim_request` and `roster_snapshot`; today at most
  `{ "raid_answer" }`. The companion writes it; the API's `GET /v1/addon/inbox` body omits it.
  The addon offers an action that writes such an entry only when its name is listed (the
  feature check), so a player on an older companion is never left with an answer that never
  sends.

---

## 4. Companion outbox (`ForeverSixtyDB.outbox`)

**Who writes, who reads, how versioned.** Lane L2 writes it from the addon on `PLAYER_LOGOUT`,
so it holds what the player's last session left; Lane L7 (the companion) reads it from the
`ForeverSixty.lua` saved-variables file and sends it to the site. The addon reads back only this
character's `export.saved_at` (the build dialog compares it with the inbox `ack`,
`BuildDialog.savedAtFor`); it cannot see whether an upload happened. `format` starts at 1 and is the version this contract
keys on; the companion ignores an outbox whose `format` it does not know, leaving the file
untouched. Each of `sim_request` and `roster_snapshot` is `nil` when there is nothing to send,
and the companion treats a missing key and `nil` the same. `export.code` is the codec's own
`FS1:` export string, unchanged from what the addon already writes per character; the outbox
holds it under one key so the companion has one place to look.

```lua
ForeverSixtyDB.outbox = {
  format = 1,
  export = { character = "Obnoxious-Yell", code = "FS1:...", saved_at = "2026-11-04 14:02", score_visible = false | nil },

  sim_request = { character = ..., spec = "warrior-arms", requested_at = ..., gear_code = "FS1:..." } | nil,
  roster_snapshot = { guild = "OLYMPUS XXVII", members = { { name=..., level=20, spec="warrior-arms", gear_gap=14, build="Arms leveling", seen_at=..., class="WARRIOR" }, ... } } | nil,
  raid_answer = { { character = ..., raid_id = 42, answer = "in", late_minutes = nil, answered_at = 1796753040 }, ... } | nil,
}
```

Notes for the reader:

- `export.character` is `<name>-<realm>`: the name exactly as the export's `who=` field writes
  it (first and last name on a client with last names, "Obnoxious Yell"), then the realm name
  with its spaces and hyphens removed ("ClassicBetaPvP"): "Obnoxious Yell-ClassicBetaPvP". The
  example above is a character with no last name on a realm called Yell.
- `export.code`'s guild part (added 2026-11-13, addon hub lane L7): after `guild=<name>:<rank index>`
  the code carries `guildranks=<rank 0>,<rank 1>,...`, the guild's rank names as the client names them
  (`GuildControlGetRankName`, the guild master first), each URL-encoded, so the site's raider ranks
  control can show `Raider` rather than `Rank 3`. Its own section rather than a third `guild=` field:
  every reader forgives a section it does not know, while a third field would make today's readers
  refuse the code or drop the guild. Display text only; nothing trusts a rank by its name (the rank
  index stays the fact). Absent where the client cannot read the names. The site's FS1 reader
  (`web/src/lib/planner/fs1.ts`) reads it into `guild.rankNames`.
- `export.score_visible` (added 2026-11-08) is `false` when the player turned off "Show my Forever
  Score to others" in Settings, absent (visible) otherwise. The site keeps the choice per character
  and leaves a hidden character out of the nightly Data addon (contract 5), so no other player's
  tooltip, chat badge, guild tab or group panel shows it; the inbox's `own_score` (contract 3)
  keeps showing it to the player.
- `export.saved_at` is the player's local wall time as `YYYY-MM-DD HH:MM`. It is what the build
  dialog compares the site's ack against; the site's own time is in the inbox `ack`, not here.
- `sim_request` exists only after the player asked for a sim; `requested_at` and `gear_code` are
  as of that request, so a request made at level 20 is not answered with gear from level 24.
- `roster_snapshot.members[*]` mirrors the `hello` fields of contract 2 plus `name` and
  `seen_at`; `build` is the member's build name as that member's addon announced it, and
  `gear_gap` is the same integer. The member fields are exactly `name`, `level`, `spec`,
  `gear_gap`, `build`, `seen_at` and `class`; there is no `scoreDate` here, because the site
  holds the score itself. `seen_at` is `YYYY-MM-DD HH:MM` local. `class` is the classFilename
  from `GetGuildRosterInfo` ("WARRIOR"), absent for a name the client's guild roster does not
  hold yet. A snapshot carries only the members the guild tab has live data for.
- `roster_snapshot.optout_codes` (added 2026-11-14) is a list of `{ name, code }`, present only
  when a guild member's public note carries a "Remove my character" code (`FS-` and six of
  A-Z without I and O, and 2-9): `name` as `GetGuildRosterInfo` gives it, `code` the code alone,
  never the rest of the note. A snapshot with codes is sent even when `members` is empty; the
  API then stores no roster and only removes those characters from the character directory
  (api/internal/directory/optout.go), and only when the sender is in the guild it names.
- `raid_answer` (added 2026-11-08) is a list, one entry per raid the player answered in game
  (the addon panel's Tonight buttons) since the companion last cleared it; a second answer for
  the same raid replaces the first. `character` is the `export.character` form; `answer` is
  `"in"`, `"late"`, `"bench"` or `"out"`; `late_minutes` is absent from the panel (it offers
  no minutes) and otherwise 15, 30 or 60 with `"late"`; `answered_at` is the client's `time()`,
  Unix seconds UTC. The addon writes it at the click, not only at logout, and only when the
  inbox's `accepts` lists `raid_answer`. The companion uploads the entries, then removes from
  the file those the site accepted or refused, leaving every other key untouched. The API
  applies an entry only when the raid is still open to the character and `answered_at` is
  later than the stored sign-up's `updated_at` (a newer answer from the app, site or Discord
  wins), keeping the stored role, else the role of the character's spec, and rule R3 (one
  character per account in or late) as any sign-up does. The addon treats its answer as sent
  once a `raid_signup` for the raid carries an `answered_at` at or after the click.
  `docs/contracts/fixtures/outbox-raid-answer.json` is one outbox with one entry.
  The site's answer (`POST /v1/addon/exports`, `outbox.raid_answer`) is a list in the
  outbox's order, one per entry, echoing its `character`, `raid_id` and `answered_at` with a
  `status`: `accepted` (stored, or already what was stored), `refused` with a `reason`
  (`stale`: a later answer is stored; `closed`: the raid is locked to the character,
  cancelled, logged or over; `not_found`; `not_yours`: not the account's verified character in
  the raid's guild; `unknown_character`; `invalid`), or `deferred` (not applied this time: past
  the 20 an upload applies). The companion removes the accepted and refused entries and keeps
  the deferred ones. A failed read on the site fails the whole post, so nothing is removed.

---

## 5. Nightly data addon v2 (`ForeverSixtyData`)

**Who writes, who reads, how versioned.** Lane L6 writes it nightly from the API (the file
players install as the Forever Sixty data addon, which holds the site's scores); the addon's
`Score` module (Lane L2) reads it. Today's reader (`addon/ForeverSixty/Ratings.lua`) is
`FORMAT = 1`. This block is `format = 2`: an older addon that meets `format = 2` refuses it with
one line, and this addon refuses anything newer than 2 the same way. The score formula lives in
the API (`api/internal/rating`); the addon displays and dates the score and never computes it.

```lua
ForeverSixtyData = {
  format = 2, generated = "2026-11-04",
  characters = {
    ["Obnoxious Yell-ClassicBetaPvE2"] = { score = 1560, tier = "epic", as_of = "2026-11-04",
      components = { gear = 412, experience = 350, parses = 540, attendance = 180, discipline = 78 },
      gear_score = 412, item_level = 31, spec = "warrior-arms",
      experience = { dungeons = 14, raid_kills = 0, alts = 2 },
      best_parses = { ["Lucifron"] = 71 }, attendance = 0.9, fights = 12, profile = "/character/us/normal/obnoxious-yell" },
    -- a verified guild member with no logs yet
    ["Quiet Fern-ClassicBetaPvE2"] = { score = nil, item_level = 22, spec = "warrior-fury", profile = "/character/us/normal/quiet-fern" },
  },
  guilds = { ["OLYMPUS XXVII"] = { standing = 3, nights = 4, roster = 31, attendance = 0.8, members = { "Obnoxious Yell-ClassicBetaPvE2", "Quiet Fern-ClassicBetaPvE2", ... },
                                   raider_ranks = { 2, 3, 4 } } },
}
```
Tiers by score: `common` < 500, `uncommon` < 1000, `rare` < 1500, `epic` < 2000, `legendary` ≥ 2000. These thresholds are provisional: the API lane sets the final numbers from the live distribution before week 2 closes, and the addon reads `tier` from the record, never computing it.

Notes for the reader:

- **What changes from format 1.** Format 1 keys characters and guilds by the slug
  `region:realm:name` (`Ratings.characterKey`), carries `generated` as an RFC 3339 timestamp
  that `Ratings.ageOf` reads, a single `rating`, and six components (`output`, `survival`,
  `mechanics`, `utility`, `preparation`, `activity`) taken from the old log-based rating. Format
  2 keys characters by `Name-Realm` and guilds by guild name, carries `generated` as `YYYY-MM-DD`, and replaces `rating` and
  the six components with `score`, `tier`, `as_of` and the five components above. `fights` keeps
  its name (it now counts the rated fights the score rests on). `gear_score`, `item_level`, `spec`, `experience`, `best_parses`,
  `attendance` and `profile` are new. Lane L2 updates `Ratings` (or replaces it with `Score`) in
  step; the old six-component tooltip line is retired with format 1.
- `as_of` is the date of the newest rated fight the score rests on (`rating.ScoreV2`'s own),
  `YYYY-MM-DD`; the addon shows it as "as of 4 Nov" beside the score and never shows a score without its date. `generated` is when the file
  was written, and in format 2 it is a date-only string (`YYYY-MM-DD`). Today's `Ratings.ageOf`
  requires an RFC 3339 timestamp, so the format 2 reader must parse a date-only value (treat it
  as the start of that day, UTC). A file whose `generated` is more than three days old is shown but marked stale,
  as today.
- `tier` is one of the five names above, which are the client's own item-quality names and use
  the client's quality colours. A missing or unknown `tier` shows the score uncoloured.
- `components` values sum to `score`. `best_parses` keys are boss names, shown as given.
  `attendance` is a fraction (0.9 is 90 percent). `profile` is a site path, shown to the player
  only as a copyable address.
- `guilds[*].members` holds the `Name-Realm` keys of `characters`; the other guild fields are
  the site's own numbers, shown as given.
- **Keys.** A character's key is `Name-<realm>`: its name as the game shows it, and the
  client's own realm normalised by removing every space and hyphen (`Classic Beta PvP` is
  written `ClassicBetaPvP`, `Classic Beta PvE 2` is `ClassicBetaPvE2`), the second form
  `Score.forCharacter` looks a character up by and the one every spelling of the realm reduces
  to. The realm comes from the first source that has one: the Battle.net import's realm name
  (`characters.realm_name`), else the stored export's `who=` realm, else the realm half of the
  newest rated row's logged unit (`Name-Realm`). A character with no realm from any of them,
  or no stored name, has no record (logged and counted) rather than a guessed key. A guild's
  key is its name as `GetGuildInfo` returns it. Neither key carries the region (nor the guild
  key the ruleset), so two characters or guilds that would share one are both left out rather
  than one read as the other.
- **Flagged reports count for nothing.** A report the site flagged as tampered or unverified
  is not evidence of anything a record says. The score's fights, `as_of`, `fights`,
  experience, parses, attendance, discipline and `item_level` never read it, and neither do
  `best_parses` or a guild's `nights` and `standing`. A character whose only rated fights are
  in flagged reports has no score, so it gets a no-logs record. The site keeps a flagged
  report's rows until moderation withdraws them, but every reader of reports a player or guild
  sees leaves it out: this file, the inbox (contract 3's `last_raid`), the site's rating pages
  and fight cards, its recent-reports feed and its guild pages. They select reports by one of
  two rules: not private and not flagged (`presence.EvidenceReport`), or, for the guild centre's
  own counts as the guild's verified members see them, which include the guild's private
  nights, not flagged (`presence.NotFlagged`). The guild centre's Progression tab is public and
  its counts depend on the viewer: a verified member reads the guild's own numbers, anyone else
  the public ones (`presence.EvidenceReport`).
  When reports are flagged, a one-off job (`rating-rerate-flagged`) re-rates the newest clean
  fight of every character whose score they moved (the characters in them; their guild-mates,
  the guild's verified members and its raiders of the last 90 days; and the characters linked
  to the same accounts), so the stored
  score history ends on the score without the flagged report. The formula and its model
  version do not change.
- **Who is in the file.** Every character with a rated fight in a public, unflagged report in
  the last 90 days, and every verified guild member, has a record; `rating.ScoreV2` alone
  decides which kind: a score is a scored record, and a character with no rated fight in a
  public, unflagged report has a no-logs record, `{ score = nil, profile = ... }` plus
  `item_level` and `spec` when they are known, and no `tier`, `as_of` or `components`: the
  addon shows "no logs yet", never a zero. A character whose account asked to be anonymous
  has no record and is in no guild's `members`. `fights` is how many rated fights in public,
  unflagged reports the score rests on (not only the last 90 days'), and `best_parses` the
  best overall percentile per boss from the rated fights of the last 90 days (an empty table
  when none is that recent). `item_level` and `spec` are absent when the site does not know
  them. Fractions are written to the hundredth.
- **Guild fields.** `standing` is the guild's rank among every guild with a verified member, by
  distinct raid bosses killed in its unflagged reports in the last 90 days, ties by
  `attendance` (guilds still tied share a rank). `nights` is the distinct UTC dates of its
  public, unflagged reports in the last 90 days.
  `roster` is its verified member count. `raider_ranks` (added 2026-11-13) are the guild rank
  indexes its officers count as raiders (0 is the guild master, the index `GetGuildRosterInfo`
  answers), sorted; absent until an officer sets them (`PATCH /v1/guilds/{id}/settings`
  `raider_rank_indexes`, migration 0103), and the addon then counts every level 60 as a raider.
  `attendance` is the mean of the attendance fractions
  of its listed members that have a score (a no-logs member has no fraction and is not
  counted), absent when none has one.
- `docs/contracts/fixtures/data-addon-v2.lua` is the file the API's nightly job writes for its
  golden test's seeded database, byte for byte once the run's dates are moved onto the
  fixture's (`api/internal/dataaddon/golden_test.go`).
