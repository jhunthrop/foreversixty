import { describe, expect, it } from 'vitest';
import fixtureMeta from '../../fixtures/report/meta.json';
import { fixtureBulkResult, fixtureResult, fixtureWeightsResult } from '../../test-support/sim-api';
import type { ReportMeta } from './types';
import {
  characterShellMeta,
  guildClaimShellMeta,
  guildInviteShellMeta,
  guildSettingsShellMeta,
  guildPreviewImage,
  guildShellMeta,
  rankingsShellMeta,
  reportShellMeta,
  simShellMeta,
  SITE_CARD,
  titleize,
} from './og-meta';

const API = 'https://api.foreversixty.test';
const meta = fixtureMeta as ReportMeta;

describe('shell unfurl values', () => {
  it('titles a report and describes its night in plain numbers', () => {
    const shell = reportShellMeta(meta, API);
    expect(shell.title).toBe('Sanguine Depths, fixture night · Forever Sixty');
    expect(shell.description).toBe('4 fights in Sanguine Depths, 2 boss kills, logged 2026-09-26.');
    expect(shell.image).toBe(`${API}/reports/fixture2abcd/card.png`);
    expect(shell.canonical).toBe('https://foreversixty.gg/reports/fixture2abcd');
  });

  it('says one fight and no boss kills without reading oddly', () => {
    const single: ReportMeta = {
      ...meta,
      title: 'One pull',
      fights: [{ ...meta.fights[0], kill: false }],
    };
    expect(reportShellMeta(single, API).description).toBe(
      '1 fight in Sanguine Depths, no boss kills, logged 2026-09-26.',
    );
  });

  it('falls back to the zone and the night’s date when a report has no title', () => {
    expect(reportShellMeta({ ...meta, title: '' }, API).title).toMatch(
      /^Sanguine Depths · 2[67] Sep 2026 · Forever Sixty$/,
    );
  });

  it('titleizes an encounter slug', () => {
    expect(titleize('warden-kelthas')).toBe('Warden Kelthas');
    expect(titleize('the-drowned-city')).toBe('The Drowned City');
  });

  it('describes a rankings page from its totals', () => {
    const shell = rankingsShellMeta('warden-kelthas', { total: 812, updated_at: '2026-12-09T21:04:00Z' });
    expect(shell.title).toBe('Warden Kelthas rankings · Forever Sixty');
    expect(shell.description).toBe('812 ranked kills of Warden Kelthas, updated 2026-12-09.');
    expect(shell.canonical).toBe('https://foreversixty.gg/rankings/warden-kelthas');
    expect(shell.image).toBe('https://foreversixty.gg/og/index.png');
  });

  it('describes a character by ruleset and region', () => {
    const shell = characterShellMeta(
      { region: 'us', ruleset: 'hardcore', slug: 'elyra-duskvale' },
      {
        character: { name: 'Elyra Duskvale', region: 'us', ruleset: 'hardcore', class: 'Priest' },
        best: [{}, {}],
        history: [{}, {}, {}],
      },
    );
    expect(shell.title).toBe('Elyra Duskvale · Hardcore US · Forever Sixty');
    expect(shell.description).toBe('3 ranked fights across 2 encounters.');
    expect(shell.canonical).toBe('https://foreversixty.gg/character/us/hardcore/elyra-duskvale');
  });

  it('describes a guild by its progression', () => {
    const shell = guildShellMeta(
      { region: 'eu', ruleset: 'normal', slug: 'the-last-watch' },
      {
        guild: { name: 'The Last Watch', region: 'eu', ruleset: 'normal' },
        progression: [
          { kills: 3, pull_count: 40 },
          { kills: 0, pull_count: 12 },
        ],
      },
      API,
    );
    expect(shell.title).toBe('The Last Watch · Normal EU · Forever Sixty');
    // Only the first row has been killed at all (kills: 3 > 0); the second (kills: 0) has
    // not. "Bosses down" counts distinct bosses defeated, not total kill events, so this is
    // one boss down, not three -- see the next test for the case that distinguishes them.
    expect(shell.description).toBe('1 boss down over 52 pulls.');
    expect(shell.canonical).toBe('https://foreversixty.gg/guild/eu/normal/the-last-watch');
  });

  it('counts a repeatedly-farmed boss once, not by its kill count', () => {
    const shell = guildShellMeta(
      { region: 'eu', ruleset: 'normal', slug: 'the-last-watch' },
      {
        guild: { name: 'The Last Watch', region: 'eu', ruleset: 'normal' },
        progression: [{ kills: 3, pull_count: 12 }],
      },
      API,
    );
    expect(shell.description).toBe('1 boss down over 12 pulls.');
  });

  it('points a level II guild at its own preview, versioned', () => {
    const head = {
      guild: { id: 42, name: 'Censored', region: 'us', ruleset: 'normal', preview_version: 'ab12cd34ef56' },
    };
    const shell = guildShellMeta({ region: 'us', ruleset: 'normal', slug: 'censored' }, head, API);
    expect(shell.image).toBe(`${API}/v1/guilds/42/og.png?v=ab12cd34ef56`);
  });

  it('gives a level I guild the site card', () => {
    const head = {
      guild: { id: 42, name: 'Censored', region: 'us', ruleset: 'normal', preview_version: null },
    };
    expect(guildShellMeta({ region: 'us', ruleset: 'normal', slug: 'censored' }, head, API).image).toBe(
      SITE_CARD,
    );
    expect(guildPreviewImage({ guild: { name: 'Censored', region: 'us', ruleset: 'normal' } }, API)).toBe(
      SITE_CARD,
    );
  });
});

describe('guild sub-route shells', () => {
  it('titles the claim page without indexable content', () => {
    const shell = guildClaimShellMeta(
      { region: 'us', ruleset: 'hardcore', slug: 'the-last-watch' },
      'The Last Watch',
    );
    expect(shell.title).toBe('Claim The Last Watch · Forever Sixty');
    expect(shell.canonical).toBe('https://foreversixty.gg/guild/us/hardcore/the-last-watch/claim');
  });

  it('titles the settings page', () => {
    const shell = guildSettingsShellMeta(
      { region: 'us', ruleset: 'hardcore', slug: 'the-last-watch' },
      'The Last Watch',
    );
    expect(shell.title).toBe('The Last Watch settings · Forever Sixty');
    expect(shell.canonical).toBe('https://foreversixty.gg/guild/us/hardcore/the-last-watch/settings');
  });

  it('gives the invite page a generic, non-guild-scoped title (ruling 6: no public lookup by token)', () => {
    const shell = guildInviteShellMeta('abc-123');
    expect(shell.title).toBe('Join a guild · Forever Sixty');
    expect(shell.canonical).toBe('https://foreversixty.gg/guild/invite/abc-123');
  });
});

describe('simShellMeta', () => {
  const result = fixtureResult;

  // The fixture's own numbers, not the plan draft's: dps.mean is 101.4257331012062, which
  // rounds to 101, and dps.error is 0.13211098764310886, so the 95% band is
  // 1.96 * 0.13211098764310886 = 0.2589..., which formatMargin renders as one decimal
  // (below 10): "0.3".
  it('names the spec and the figure in the title, and the run in the description', () => {
    const meta = simShellMeta(result);
    expect(meta.title).toBe('Fury Warrior, 101 DPS · Forever Sixty');
    expect(meta.description).toBe(
      `Simulated on engine ${fixtureResult.engine_version}: 101 DPS ± 0.3 over 3,000 iterations, raid-buffed, 3:00, single target.`,
    );
    expect(meta.canonical).toBe('https://foreversixty.gg/sim/simfixtureab');
    expect(meta.image).toBe('https://foreversixty.gg/og/index.png');
  });

  it('uses the spec slug itself when the spec list does not know it', () => {
    const meta = simShellMeta({ ...result, request: { ...result.request, spec: 'warrior-gladiator' } });
    expect(meta.title).toBe('warrior-gladiator, 101 DPS · Forever Sixty');
  });

  it('counts the iterations the run actually asked for', () => {
    const meta = simShellMeta({ ...result, request: { ...result.request, iterations: 10000 } });
    expect(meta.description).toContain('10,000 iterations');
  });

  it('says solo rather than raid-buffed when the summary records no buff on the player', () => {
    const meta = simShellMeta({ ...result, summary: { ...result.summary, auras: [] } });
    expect(meta.description).toContain('solo, 3:00, single target');
    expect(meta.description).not.toContain('raid-buffed');
  });
});

// Defect fix: the name a member gave a saved sim ("Name this sim", SaveSimForm.svelte) used
// to reach neither simShellMeta's input (SimResult had no title field at all) nor its
// output, so a shared link's <title>/og:title/og:description always read the same composed
// spec-and-DPS sentence -- the field report's own repro is this exact string.
describe('simShellMeta with a member-given title', () => {
  const named = 'Thoradin - Fury Warrior, raid-buffed BWL night';

  it('leads the title with the member’s own name, not the composed spec/DPS line', () => {
    const meta = simShellMeta({ ...fixtureResult, title: named });
    expect(meta.title).toBe(`${named} · Forever Sixty`);
  });

  it('leads the description with it too, ahead of the same numbers as always', () => {
    const meta = simShellMeta({ ...fixtureResult, title: named });
    expect(meta.description.startsWith(`${named}. Simulated on engine`)).toBe(true);
  });

  it('falls back to the composed title/description when no title was given, unchanged', () => {
    const untitled = simShellMeta(fixtureResult);
    const explicitlyEmpty = simShellMeta({ ...fixtureResult, title: '' });
    expect(untitled.title).toBe('Fury Warrior, 101 DPS · Forever Sixty');
    expect(explicitlyEmpty).toEqual(untitled);
  });

  it('carries a title through a bulk and a weights kind’s own unfurl too', () => {
    const bulk = simShellMeta({ ...fixtureBulkResult, sim_id: 'simfixtureab', title: named });
    expect(bulk.title).toBe(`${named} · Forever Sixty`);
    const weights = simShellMeta({ ...fixtureWeightsResult, sim_id: 'simfixtureab', title: named });
    expect(weights.title).toBe(`${named} · Forever Sixty`);
  });
});

describe('simShellMeta by kind', () => {
  it('names Top Gear and its headline, item included', () => {
    const meta = simShellMeta({ ...fixtureBulkResult, sim_id: 'simfixtureab' });
    expect(meta.title).toBe('Top Gear · Fury Warrior · Forever Sixty');
    // The fixture's own combo count, not a typed-out literal: Task 9's report already
    // documents this same fixture carrying 7 combos (a 7th was added by a fix round after
    // the plan's own draft was written against a 6-combo fixture), and hardcoding either
    // number here would drift the moment the fixture changes again.
    expect(meta.description).toContain(`${fixtureBulkResult.combos.length} combinations`);
    expect(meta.description).toContain('+41 DPS from Helm of Wrath');
  });

  it('says "no combinations" for an empty result, as the API’s headline rule does', () => {
    const meta = simShellMeta({
      ...fixtureBulkResult,
      sim_id: 'simfixtureab',
      combos: [],
    });
    expect(meta.description).toContain('no combinations');
  });

  it('names stat weights and lists the top three', () => {
    const meta = simShellMeta({ ...fixtureWeightsResult, sim_id: 'simfixtureab' });
    expect(meta.title).toBe('Stat weights · Fury Warrior · Forever Sixty');
    expect(meta.description).toContain('Attack power 1.00');
  });

  it('leaves a plain run exactly as it was', () => {
    const meta = simShellMeta(fixtureResult);
    expect(meta.title).toContain('DPS · Forever Sixty');
  });
});
