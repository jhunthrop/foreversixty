// web/src/lib/report/types.ts
// TypeScript mirrors of the engine's report JSON. Every field name here is the Go
// `json:` tag on the matching struct in logs/engine/summary, logs/engine/store,
// logs/engine/session and logs/engine/units; anything renamed there has to be renamed
// here, and src/fixtures/report/fixture.test.ts fails when the two drift.
//
// Two Go conventions leak through and must not be "tidied":
//   * `omitempty` fields are optional here, because Go omits their zero value.
//   * event.Item carries no `json:` tags at all, so its keys are the Go field names --
//     ID, ItemLevel, Enchants, BonusIDs, Gems -- with the capitalisation Go gave them.

/** summary.Ability */
export interface Ability {
  spell_id: number;
  name: string;
  /** The pet or guardian that cast it, when the ability is theirs and not the owner's own. */
  via?: string;
  school?: number;
  total: number;
  effective: number;
  overheal?: number;
  overkill?: number;
  absorbed?: number;
  resisted?: number;
  blocked?: number;
  hits: number;
  crits: number;
  ticks: number;
  /** Miss type (ABSORB, PARRY, DODGE, …) to count. */
  misses?: Record<string, number>;
  min: number;
  max: number;
}

/** summary.Pair — one source's or target's share of a row. */
import type { ReportSource } from './imported';

export interface Pair {
  guid: string;
  name: string;
  total: number;
  /** Healing only (engine 0.3.3 and a measure): what the heals on this unit did not need. */
  overheal?: number;
}

/** What did not land on (or from) an actor: absorbed and blocked amounts, avoided hits by type. */
export interface Mitigated {
  absorbed: number;
  blocked: number;
  misses: Record<string, number>;
}

/** Set by the whole-night fold: where each pull sits on the night's clock. */
export interface PullMark {
  label: string;
  start_ms: number;
  end_ms: number;
  kill: boolean;
}

/** The key an ability is listed under: its spell, and the pet it was cast via, since a pet's row is its own. */
export function abilityKey(ability: Pick<Ability, 'spell_id' | 'via'>): string {
  return `${ability.spell_id}|${ability.via ?? ''}`;
}

/** summary.Actor — one row of Damage Done, Damage Taken, Healing or Healing Taken. */
export interface Actor {
  guid: string;
  name: string;
  class?: string;
  total: number;
  effective: number;
  overheal?: number;
  absorbed?: number;
  active_ms: number;
  abilities: Ability[];
  targets: Pair[];
  /** One bucket per second from the fight's start. */
  series: number[];
  /** Set by the whole-night fold: the combat time this actor was present for, which their per-second figure divides by. */
  time_ms?: number;
  /** Set by sim/adapter on a sim pet row whose active_ms is its measured time summoned. */
  pet_uptime?: boolean;
  /** Set on the client for a sim pet row saved before pet uptime was measured: Active reads a dash. */
  active_unknown?: boolean;
  /** Set on the client when the row's totals and targets were measured from the fight's events. */
  measured?: boolean;
  /** Set with `measured`: what did not land, measured, so the table's mitigation line is exact too. */
  mitigated?: Mitigated;
}

/** summary.DamageRef — one damage event kept for the deaths view. */
export interface DamageRef {
  at_ms: number;
  source_guid: string;
  source_name: string;
  spell_id: number;
  spell_name: string;
  amount: number;
  overkill?: number;
  absorbed?: number;
  hp_after?: number;
  max_hp?: number;
}

/** summary.HealRef: one heal on a dying player, engine 0.2.0 and later. */
export interface HealRef {
  at_ms: number;
  source_guid: string;
  source_name: string;
  spell_id: number;
  spell_name: string;
  amount: number;
  overheal?: number;
  absorbed?: number;
  /** The target's health after the heal, from the advanced fields; absent before engine 0.2.2. */
  hp_after?: number;
  max_hp?: number;
}

/** summary.AuraRef */
export interface AuraRef {
  spell_id: number;
  name: string;
  source_guid?: string;
  type?: string;
  at_ms: number;
  stacks?: number;
}

/** summary.Death */
export interface Death {
  guid: string;
  name: string;
  class?: string;
  at_ms: number;
  killing_blow?: DamageRef;
  /** Set by the whole-night fold: which pull this death happened in. */
  label?: string;
  last: DamageRef[];
  /** The last heals landed on the player before the death. Absent from summaries written before engine 0.2.0. */
  heals?: HealRef[];
  auras_held: AuraRef[];
  auras_lost: AuraRef[];
  release_ms?: number;
}

/** summary.Segment — one application window of an aura. */
export interface Segment {
  start_ms: number;
  end_ms: number;
  stacks: number;
  source_guid?: string;
}

/** summary.AuraTrack — one aura on one target. `type` is BUFF or DEBUFF. */
export interface AuraTrack {
  target_guid: string;
  target_name: string;
  spell_id: number;
  name: string;
  type: string;
  /** The spell's school mask; absent on summaries written before the engine recorded it. */
  school?: number;
  applications: number;
  max_stacks: number;
  uptime_ms: number;
  segments: Segment[];
  appliers: string[];
  /** Set by the whole-night fold: the combat time this track's target existed for, which uptime divides by. */
  time_ms?: number;
}

/** summary.CastRow. `sequence` holds millisecond offsets from the fight's start. */
export interface CastRow {
  guid: string;
  name: string;
  /** The caster's owner when the caster is a pet, their own GUID otherwise. Absent before engine 0.4.0. */
  owner_guid?: string;
  spell_id: number;
  spell_name: string;
  started: number;
  succeeded: number;
  failed: number;
  fail_reasons?: Record<string, number>;
  cast_time_ms: number;
  sequence: number[];
}

/** summary.ExchangeRow — one interrupt or dispel relationship. `kind` is interrupt or dispel. */
export interface ExchangeRow {
  kind: string;
  source_guid: string;
  source_name: string;
  target_guid: string;
  target_name: string;
  spell_id: number;
  spell_name: string;
  extra_spell_id: number;
  extra_spell_name: string;
  count: number;
}

/** summary.ResourceTrack. `power_type` is the game's power index (0 mana, 1 rage, 3 energy). */
export interface ResourceTrack {
  guid: string;
  name: string;
  power_type: number;
  series: number[];
  gained: number;
  spent: number;
  zero_ms: number;
  /** The largest maximum the log reported for this power: the cap the graph draws. Absent before engine 0.4.0. */
  max?: number;
  /** Whole seconds the reading was at the cap, times 1000. Recomputed by the window scope from the sliced series. */
  at_max_ms?: number;
  /** Power gained past the cap. The whole fight's figure under any window: the summary cannot cut it down. */
  wasted?: number;
}

export type MechanicKind = 'avoidable' | 'unavoidable' | 'interrupt' | 'dispel';

/** summary.MechanicHit — one player's history with an avoidable or unavoidable ability. */
/** summary.MechanicHit — one player's history with a listed ability; `absorbed` is what shields ate of it (engine 0.3.6). */
export interface MechanicHit {
  guid: string;
  name: string;
  hits: number;
  damage: number;
  first_ms: number;
  last_ms: number;
  /** True when this player's killing blow was this mechanic. */
  killed: boolean;
  /** Set by the whole-night fold: the pulls on which this player was hit. */
  pulls?: number;
  absorbed?: number;
}

/** summary.MechanicRow — one listed ability from the encounter's mechanics table, rendered against what actually happened. */
export interface MechanicRow {
  spell_id: number;
  name: string;
  kind: MechanicKind;
  note?: string;
  /** The one role meant to take this ability, from the table: "tank" for a frontal cleave. */
  role?: string;
  /** Avoidable and unavoidable: who it hit. */
  players?: MechanicHit[];
  /** Interrupt: casts the enemies started and how many were stopped. */
  casts?: number;
  stopped?: number;
  /** Dispel: applications on players and how many were dispelled. */
  applied?: number;
  dispelled?: number;
  /** Interrupt and dispel (engine 0.3.4): what the spell did when it went through -- damage to players, healing of the enemies. */
  damage?: number;
  healed?: number;
  /** Set by the whole-night fold: the pulls on which this mechanic hit anyone. */
  pulls_hit?: number;
  /** Set by the whole-night fold: the encounter whose table lists this row. A night
      folds several bosses, and two bosses can list the same spell id. */
  encounter_id?: number;
  /** Set by the whole-night fold: that encounter's name, for the boss heading. */
  encounter?: string;
}

/** One boss in the night's mechanics block: the denominator behind "hit someone on 6 of 18 pulls". */
export interface MechanicsBoss {
  encounter_id?: number;
  name: string;
  /** That boss's pulls folded into the night: loaded pulls, not pulls the night expected. */
  pulls: number;
}

/** summary.MechanicsBlock — the fight's mechanics table, rendered against what actually happened. `table_found` is false when the fight's encounter has no table, and the block is then empty. */
export interface MechanicsBlock {
  table_found: boolean;
  rows: MechanicRow[];
  /** Set by the whole-night fold only: the bosses whose pulls it folded, in fight order. */
  bosses?: MechanicsBoss[];
  /** Set by the whole-night fold only: the players who were in a pull that had a table. */
  judged_players?: string[];
}

/** summary.ThreatRow. `complete` is false while the threat model admits gaps. */
export interface ThreatRow {
  guid: string;
  name: string;
  threat: number;
  model_version: string;
  complete: boolean;
}

/** summary.ThreatPair — one player's threat on one enemy, for the threat-by-target view. */
export interface ThreatPair {
  guid: string;
  name: string;
  target_guid: string;
  target_name: string;
  threat: number;
  /** Threat built on this enemy in each whole second of the fight. Absent before engine 0.4.0. */
  series?: number[];
  /** Set by the window scope: the cumulative threat at the window's end — the number that decides aggro. */
  standing?: number;
  /** Set by the window scope: the threat built inside the window, the series summed over it. */
  built?: number;
  /** Set by the window scope: true when standing and built were measured from the series, not scaled. */
  measured?: boolean;
}

/** summary.Taunt — who taunted what, when. */
export interface Taunt {
  at_ms: number;
  source_guid: string;
  source_name: string;
  target_guid: string;
  target_name: string;
  spell_id: number;
  spell_name: string;
  /** The cast came before the pull's first event; the fight holds only its debuff landing (engine 0.3.4). */
  pre_pull?: boolean;
  /** Set by the whole-night fold: which pull this taunt happened in. */
  label?: string;
}

/**
 * summary.TargetChange — an enemy's melee swing landing on a different unit from its previous
 * swing (controls and charts spec §B12). The combat log has no "target changed" event, so this
 * is inferred. Absent until the engine emits it; a summary without it draws no markers.
 */
export interface TargetChange {
  at_ms: number;
  enemy_guid: string;
  enemy_name: string;
  to_guid: string;
  to_name: string;
  basis: 'melee';
}

/** event.Item, which has no json tags: these are the Go field names verbatim. */
export interface GearItem {
  ID: number;
  ItemLevel: number;
  Enchants: number[] | null;
  BonusIDs: number[] | null;
  Gems: number[] | null;
}

/** summary.CombatantRow — gear, talents and buffs at pull. */
export interface CombatantRow {
  guid: string;
  name: string;
  spec_id?: number;
  spec?: string;
  item_level?: number;
  gear: GearItem[];
  talents: number[];
  raid_buffs: AuraRef[];
  missing_buffs: number[];
  /** What the player brought into the pull (engine 0.6.5, logs/engine/mechanics/consumables): absent
   *  when the role has no catalogue or on summaries written before it. */
  prep?: CombatantPrep;
}

/** A consumable category the at-pull check reads. */
export type PrepCategory = 'flask' | 'food' | 'weapon_enchant' | 'world_buffs' | 'combat_potion';

/** summary.CombatantRow.prep: `known` false when the log has no character sheet (nothing is proved
 *  missing then); `missing` lists only categories proved absent. */
export interface CombatantPrep {
  known: boolean;
  present: Partial<Record<PrepCategory, string[]>>;
  missing: PrepCategory[];
}

/** summary.RosterRow — the per-player line the Summary tab shows. */
export interface RosterRow {
  guid: string;
  name: string;
  class?: string;
  /** "combatant_info" or "inferred". */
  class_source?: string;
  spec_id?: number;
  spec?: string;
  role: string;
  item_level?: number;
  active_ms: number;
  activity_pct: number;
  deaths: number;
  damage_done: number;
  healing_done: number;
  damage_taken: number;
  dps: number;
  hps: number;
  dtps: number;
}

/** summary.Phase — one named stretch of a fight, from the encounter's curated table. */
export interface Phase {
  name: string;
  start_ms: number;
  end_ms: number;
}

/** summary.Summary — reports/<id>/fights/<n>/summary.json and live.json. */
export interface Summary {
  /** Set by the whole-night fold: the pulls, in order, on the night's clock. */
  pulls?: PullMark[];
  engine_version: string;
  fight_index: number;
  duration_ms: number;
  damage_done: Actor[];
  damage_taken: Actor[];
  healing: Actor[];
  healing_taken: Actor[];
  deaths: Death[];
  auras: AuraTrack[];
  casts: CastRow[];
  interrupts: ExchangeRow[];
  dispels: ExchangeRow[];
  resources: ResourceTrack[];
  threat: ThreatRow[];
  combatants: CombatantRow[];
  roster: RosterRow[];
  /** Absent from summaries written before engine 0.3.0. */
  mechanics?: MechanicsBlock;
  /** Absent from summaries written before engine 0.3.1. */
  threat_by_target?: ThreatPair[];
  /** Absent from summaries written before engine 0.3.1. */
  taunts?: Taunt[];
  /** The stretches this fight was fought in. Absent from summaries written before engine 0.5.1. */
  phases?: Phase[];
  /** Absent until the engine infers boss target changes (controls and charts spec §B12). */
  target_changes?: TargetChange[];
}

/** units.Unit */
export interface Unit {
  guid: string;
  name: string;
  /** player, creature, pet, npc, object. */
  kind: string;
  npc_id?: number;
  flags: number;
  owner_guid?: string;
  class?: string;
  class_source?: string;
  spec_id?: number;
  item_level?: number;
  first_seen: string;
  last_seen: string;
}

/** session.Health */
export interface Health {
  engine_version: string;
  layout: string;
  layout_verified: boolean;
  layout_inferred: boolean;
  advanced_logging: boolean;
  missing_header: boolean;
  lines: number;
  parse_errors: number;
  unknown_events: Record<string, number>;
  dropped_lines: number;
  clock_jumps: number;
  year_rollovers: number;
  header_restarts: number;
}

/** store.FightEntry — one fight's line in report.json. `kind` is encounter or trash. */
export interface FightEntry {
  index: number;
  kind: string;
  name: string;
  encounter_id?: number;
  difficulty?: number;
  size?: number;
  kill: boolean;
  in_progress: boolean;
  zone?: string;
  start: string;
  end: string;
  duration_ms: number;
  players: string[];
  /** Every player death in range. */
  deaths: number;
  /** Hostile NPCs that died in range, each once (engine 0.6.0). Absent on a fight indexed
   *  earlier, whose retired npc_kills double counted: read it through lib/report/kill-counts. */
  mob_deaths?: number;
  /** How many of mob_deaths the logger's group killed. Absent before engine 0.6.0. */
  group_kills?: number;
  /** Player deaths among the group. Absent before engine 0.6.0. */
  group_deaths?: number;
  /** The players flagged MINE, PARTY or RAID during this fight. Absent before engine 0.6.0,
   *  and when nobody was; fall back to the report-wide unit flags then. */
  group?: string[];
  /** On a wipe, the boss's health the last time the log showed it; -1 when it never did. Absent from reports written before engine 0.2.0. */
  boss_health_pct?: number;
}

/** store.Report — reports/<id>/report.json. */
export interface ReportFile {
  report_id: string;
  engine_version: string;
  health: Health;
  fights: FightEntry[];
  units: Unit[];
}

export type Visibility = 'public' | 'unlisted' | 'private' | 'guild';
export type ReportStatus = 'live' | 'complete' | 'processing' | 'failed';

/** The `data` payload of GET /v1/reports/{id}. */
export interface ReportMeta {
  id: string;
  title: string;
  visibility: Visibility;
  owner: { id: number; battletag: string } | null;
  guild?: { id: number; name: string; ruleset: string; region: string };
  zone: string;
  /** The character the upload was logged by: `{ key, name }` as GET /v1/reports/{id} answers, null when none was set (an older "region/ruleset/slug" string still reads); absent when none was set. */
  logging_character?: string | { key?: string; name?: string } | null;
  /** Where an imported report came from; null or absent on an uploaded one. */
  source?: ReportSource | null;
  status: ReportStatus;
  engine_version: string;
  fights: FightEntry[];
  players: string[];
  /**
   * The players in the logger's group (their unit flags carry MINE, PARTY or RAID). Only the
   * bundled sample's meta carries it (api/cmd/samplecut), so its first table can scope to the
   * group before report.json arrives; otherwise the island reads the units' flags.
   */
  group?: string[];
  created_at: string;
  /** Where report.json and the fight files are served from, with no trailing slash. */
  data_base_url: string;
  /** RFC 3339: the newest fight upload, else the report's creation. Absent or null from an API that predates it. */
  last_upload_at?: string | null;
  /** RFC 3339: the companion's last heartbeat while tailing. Absent or null when it has sent none. */
  heartbeat_at?: string | null;
  /** The content-phase name the API derives from `fought_at` (e.g. "launch", "raids-1"). */
  phase?: string;
  /** Why the report is kept off the rankings ("metrics_mismatch"); absent when it is not flagged. */
  flagged?: string | null;
}

/**
 * The engine normalises every empty slice to `[]`, so this is a guard rather than a
 * routine conversion: it keeps one malformed or hand-written file from throwing inside a
 * `.map()` deep in a component. Call it at the loader boundary, not in render code.
 */
export function asArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value : [];
}
