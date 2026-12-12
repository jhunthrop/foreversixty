// web/src/lib/report/night-rail.ts
// The night rail under The night (info-density r6 MUST 2): what a raid leader acts on after the
// raid. Prep (who pulled a boss with no flask, who is wearing unenchanted pieces), the players who
// died most, and what killed the first player on each wipe. Only what the pulls' summaries say:
// a player with no character sheet is never listed, and a wipe with no first death has no killer.
import { splitUnitName } from '../characters';
import { auditCombatant } from './gear-audit';
import type { NightPlayer } from './night';
import { killerText, LAST_HIT_UNLOGGED, type BossHistory } from './pulls';
import type { FightEntry, Summary } from './types';

/** The rows a rail list shows before it stops. */
export const NIGHT_RAIL_ROWS = 5;

export interface NightPrepPlayer {
  guid: string;
  name: string;
  /** Boss pulls the engine proved the player started with no flask. */
  noFlask: number;
  /** Boss pulls whose character sheet the log carried. */
  checked: number;
  /** The first such pull, to open. */
  firstNoFlask?: number;
  /** Slots with no permanent enchant on the last sheet of the night. */
  unenchanted: string[];
}

export interface NightPrep {
  /** Players with a sheet on any pull. */
  checked: number;
  noFlask: NightPrepPlayer[];
  unenchanted: NightPrepPlayer[];
}

export interface NightDeathsRow {
  guid: string;
  name: string;
  class?: string;
  deaths: number;
  /** Pulls the player died in, of the pulls the player was on. */
  diedIn: number;
  pulls: number;
}

export interface KillerPull {
  index: number;
  boss: string;
  pull: number;
}

export interface WipeKiller {
  /** "Moonfire (Lady Starsong)", or that the last hit is not in the log. */
  killer: string;
  spellId: number;
  spell: string;
  pulls: KillerPull[];
}

export interface NightRail {
  prep: NightPrep;
  deaths: NightDeathsRow[];
  killers: WipeKiller[];
}

/** The night's prep: every player with a sheet, folded over the boss pulls in order. */
export function nightPrep(
  fights: readonly FightEntry[],
  summaries: ReadonlyMap<number, Pick<Summary, 'combatants'>>,
): NightPrep {
  const players = new Map<string, NightPrepPlayer>();
  for (const fight of fights) {
    if (fight.kind !== 'encounter') continue;
    for (const combatant of summaries.get(fight.index)?.combatants ?? []) {
      const known = combatant.prep?.known === true;
      const hasSheet = combatant.gear.length > 0;
      if (!known && !hasSheet) continue;
      const found = players.get(combatant.guid) ?? {
        guid: combatant.guid,
        name: splitUnitName(combatant.name).name,
        noFlask: 0,
        checked: 0,
        unenchanted: [],
      };
      const noFlask = known && (combatant.prep?.missing.includes('flask') ?? false);
      players.set(combatant.guid, {
        ...found,
        checked: found.checked + (known ? 1 : 0),
        noFlask: found.noFlask + (noFlask ? 1 : 0),
        firstNoFlask: found.firstNoFlask ?? (noFlask ? fight.index : undefined),
        // The last sheet wins: an enchant put on mid raid is not held against its wearer.
        unenchanted: hasSheet ? auditCombatant(combatant).unenchanted : found.unenchanted,
      });
    }
  }
  const all = [...players.values()];
  const byName = (a: NightPrepPlayer, b: NightPrepPlayer): number => a.name.localeCompare(b.name);
  return {
    checked: all.length,
    noFlask: all.filter((player) => player.noFlask > 0).sort((a, b) => b.noFlask - a.noFlask || byName(a, b)),
    unenchanted: all
      .filter((player) => player.unenchanted.length > 0)
      .sort((a, b) => b.unenchanted.length - a.unenchanted.length || byName(a, b)),
  };
}

/** The players who died, the most deaths first. */
export function nightDeaths(players: readonly NightPlayer[]): NightDeathsRow[] {
  return players
    .filter((player) => player.deaths > 0)
    .map((player) => ({
      guid: player.guid,
      name: splitUnitName(player.name).name,
      class: player.class,
      deaths: player.deaths,
      diedIn: player.by_fight.filter((fight) => fight.deaths > 0).length,
      pulls: player.fights,
    }))
    .sort((a, b) => b.deaths - a.deaths || a.name.localeCompare(b.name));
}

/** What killed the first player on each wipe, the killer of the most wipes first. */
export function wipeKillers(histories: readonly BossHistory[]): WipeKiller[] {
  const byKiller = new Map<string, WipeKiller>();
  for (const history of histories) {
    for (const row of history.pulls) {
      if (row.result !== 'wipe' || row.firstDeath === undefined || row.firstDeath === null) continue;
      const killer = killerText(row.firstDeath) || LAST_HIT_UNLOGGED;
      const found = byKiller.get(killer) ?? {
        killer,
        spellId: row.firstDeath.spellId,
        spell: row.firstDeath.spell,
        pulls: [],
      };
      byKiller.set(killer, {
        ...found,
        pulls: [...found.pulls, { index: row.index, boss: history.name, pull: row.pull }],
      });
    }
  }
  return [...byKiller.values()].sort(
    (a, b) => b.pulls.length - a.pulls.length || a.killer.localeCompare(b.killer),
  );
}

export function nightRail(
  fights: readonly FightEntry[],
  summaries: ReadonlyMap<number, Pick<Summary, 'combatants'>>,
  players: readonly NightPlayer[],
  histories: readonly BossHistory[],
): NightRail {
  return {
    prep: nightPrep(fights, summaries),
    deaths: nightDeaths(players),
    killers: wipeKillers(histories),
  };
}
