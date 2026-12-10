// web/src/lib/report/wipe.ts
// "Why we wiped" (raid log spec 2026-12-09 section 4), read from one pull's summary alone: the
// first deaths, the deaths counted by what killed them, and the enemy abilities that hurt the
// raid with their biggest hit. No mechanics table and no "avoidable" mark: the encounter has no
// curated table, so the read names what happened and leaves the judgement to the raid leader.
import { splitUnitName } from '../characters';
import { MINUTE_MS } from '../format/duration';
import { deathOf, deathsInOrder, type FirstDeath } from './pulls';
import type { Summary } from './types';

/** How many first deaths the read lists. */
export const FIRST_DEATHS = 5;
/** How many abilities each table lists. */
export const WIPE_ROWS = 8;

export interface DeathCause {
  spell: string;
  spellId: number;
  school?: number;
  deaths: number;
}

export interface TakenAbility {
  spell: string;
  spellId: number;
  school?: number;
  total: number;
  /** Players it hit at least once. */
  players: number;
  /** The biggest single hit, and on whom. */
  max: number;
  maxOn: string;
}

export interface WipeRead {
  deaths: number;
  /** The first death's time; undefined with no deaths. */
  firstAt: number | undefined;
  /** Deaths in the pull's first minute. */
  deadByMinute: number;
  first: FirstDeath[];
  causes: DeathCause[];
  taken: TakenAbility[];
}

function causesOf(deaths: readonly FirstDeath[], schools: ReadonlyMap<number, number>): DeathCause[] {
  const byName = new Map<string, DeathCause>();
  for (const death of deaths) {
    const spell = death.spell === '' ? 'Unknown' : death.spell;
    const found = byName.get(spell);
    byName.set(
      spell,
      found === undefined
        ? { spell, spellId: death.spellId, school: schools.get(death.spellId), deaths: 1 }
        : { ...found, deaths: found.deaths + 1 },
    );
  }
  return [...byName.values()].sort((a, b) => b.deaths - a.deaths || a.spell.localeCompare(b.spell));
}

function takenOf(summary: Pick<Summary, 'damage_taken'>, players: ReadonlySet<string>): TakenAbility[] {
  const byName = new Map<string, TakenAbility>();
  for (const actor of summary.damage_taken) {
    if (!players.has(actor.guid)) continue;
    const victim = splitUnitName(actor.name).name;
    for (const ability of actor.abilities) {
      if (ability.effective <= 0) continue;
      const spell = ability.name === '' ? 'Melee' : ability.name;
      const found = byName.get(spell);
      if (found === undefined) {
        byName.set(spell, {
          spell,
          spellId: ability.spell_id,
          school: ability.school,
          total: ability.effective,
          players: 1,
          max: ability.max,
          maxOn: victim,
        });
      } else {
        const bigger = ability.max > found.max;
        byName.set(spell, {
          ...found,
          total: found.total + ability.effective,
          players: found.players + 1,
          max: bigger ? ability.max : found.max,
          maxOn: bigger ? victim : found.maxOn,
        });
      }
    }
  }
  return [...byName.values()].sort((a, b) => b.total - a.total).slice(0, WIPE_ROWS);
}

/** The read of one pull for `players` (the raid's GUIDs). */
export function wipeRead(
  summary: Pick<Summary, 'deaths' | 'damage_taken'>,
  players: ReadonlySet<string>,
): WipeRead {
  const deaths = deathsInOrder(summary)
    .filter((death) => players.size === 0 || players.has(death.guid))
    .map(deathOf);
  const taken = takenOf(summary, players);
  const schools = new Map(taken.map((row) => [row.spellId, row.school ?? 0]));
  return {
    deaths: deaths.length,
    firstAt: deaths[0]?.at_ms,
    deadByMinute: deaths.filter((death) => death.at_ms < MINUTE_MS).length,
    first: deaths.slice(0, FIRST_DEATHS),
    causes: causesOf(deaths, schools).slice(0, WIPE_ROWS),
    taken,
  };
}
