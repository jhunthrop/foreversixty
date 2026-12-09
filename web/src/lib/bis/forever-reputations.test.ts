// web/src/lib/bis/forever-reputations.test.ts
// Where to go names only reputations a Forever player can earn (book spec 4.3, verdict wow MUST 5).
// Forever's own reputations exist only in the client: each item's MinFactionID names its faction
// from the client's Faction table (data/pipeline/normalize/factions.py), carried into
// items/<class>.json as `reputation.faction_name`. The Classic reputations the fork's database
// names are the game's 1.12 list below. A BiS source outside both is not a Forever reputation and
// must never ship. Theramore Expeditionary Force (client faction 2799, the Alliance side of the
// Darkspear Islands set) is listed by the client, so it stays only while the client lists it.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bisDirFor, bisSourceBuild } from '../../../scripts/bis-source-build.mjs';
import activeBuild from '../../data/active-build.json';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const BUILD_DIR = path.join(ROOT, 'data/builds', activeBuild.build);
const hasData = existsSync(path.join(BUILD_DIR, 'items'));

/** The Classic 1.12 reputations (the game's own faction names). */
const CLASSIC_REPUTATIONS: ReadonlySet<string> = new Set([
  'Argent Dawn',
  'Bloodsail Buccaneers',
  'Booty Bay',
  'Brood of Nozdormu',
  'Cenarion Circle',
  'Darkmoon Faire',
  'Darkspear Trolls',
  'Darnassus',
  'Everlook',
  'Frostwolf Clan',
  'Gadgetzan',
  'Gelkis Clan Centaur',
  'Gnomeregan Exiles',
  'Hydraxian Waterlords',
  'Ironforge',
  'Magram Clan Centaur',
  'Orgrimmar',
  'Ratchet',
  'Ravenholdt',
  "Shen'dralar",
  'Silverwing Sentinels',
  'Stormpike Guard',
  'Stormwind',
  'Syndicate',
  'The Defilers',
  'The League of Arathor',
  'Thorium Brotherhood',
  'Thunder Bluff',
  'Timbermaw Hold',
  'Undercity',
  'Warsong Outriders',
  'Wintersaber Trainers',
  'Zandalar Tribe',
]);

const THERAMORE = 'Theramore Expeditionary Force';

interface Candidate {
  source?: string;
  source_kind?: string;
}

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

function jsonFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => path.join(dir, name));
}

/** Every faction the client names on an item's reputation requirement. */
function clientFactions(): Set<string> {
  const names = new Set<string>();
  for (const file of jsonFiles(path.join(BUILD_DIR, 'items'))) {
    const rows = readJson<{ items: { reputation?: { faction_name?: string } | null }[] }>(file).items;
    for (const row of rows) if (row.reputation?.faction_name) names.add(row.reputation.faction_name);
  }
  return names;
}

/** Every reputation a published BiS list names as a source (picks, runners-up, per-kind options). */
function bisReputations(): Set<string> {
  const names = new Set<string>();
  const add = (candidate: Candidate | undefined): void => {
    if (candidate?.source_kind === 'rep' && candidate.source) names.add(candidate.source);
  };
  for (const file of jsonFiles(bisDirFor(ROOT, bisSourceBuild(ROOT, activeBuild.build)))) {
    const bands = readJson<{
      bands: { slots: (Candidate & { alternatives?: Candidate[]; by_kind?: Record<string, Candidate> })[] }[];
    }>(file).bands;
    for (const slot of bands.flatMap((band) => band.slots)) {
      add(slot);
      slot.alternatives?.forEach(add);
      Object.entries(slot.by_kind ?? {}).forEach(([kind, entry]) =>
        add({ source_kind: entry.source_kind ?? kind, source: entry.source }),
      );
    }
  }
  return names;
}

describe.skipIf(!hasData)('reputations in Where to go', () => {
  const client = clientFactions();

  it('are all Forever reputations: the client lists them or they are Classic', () => {
    const foreign = [...bisReputations()].filter(
      (name) => !client.has(name) && !CLASSIC_REPUTATIONS.has(name),
    );
    expect(foreign).toEqual([]);
  });

  it('carry Theramore Expeditionary Force only while the client lists it', () => {
    if (!client.has(THERAMORE)) expect(bisReputations().has(THERAMORE)).toBe(false);
    else expect(client.has(THERAMORE)).toBe(true);
  });
});
