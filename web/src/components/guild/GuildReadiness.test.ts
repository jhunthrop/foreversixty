// web/src/components/guild/GuildReadiness.test.ts
// The Readiness tab rendered with svelte/server: an officer of a guild with no plan gets live
// Nudges and no plan sentence (every tool is free, 2026-12-06); a member sees the Read-only label.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { buildMockReadiness } from '../../fixtures/guild/mock-guild';
import type { GuildReadinessRow } from '../../lib/guild/api';
import { guildReadOnlyLabel } from '../../lib/guild/copy';
import GuildReadiness from './GuildReadiness.svelte';

function html(officer: boolean): string {
  return render(GuildReadiness, {
    props: { rows: buildMockReadiness().rows, officer, myCharacterKey: null },
  }).body;
}

function text(markup: string): string {
  return markup
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function nudges(markup: string): string[] {
  return [...markup.matchAll(/<button[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => tag.includes('data-testid="guild-readiness-nudge-'));
}

describe('GuildReadiness', () => {
  it('gives an officer of a guild with no plan live Nudges and no plan sentence', () => {
    const markup = html(true);
    expect(markup).not.toContain('guild-readiness-plan-gate');
    expect(markup).not.toContain('officer-tools-gate');
    expect(text(markup)).not.toContain(guildReadOnlyLabel);
    const tags = nudges(markup);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) {
      expect(tag).not.toMatch(/\sdisabled(=""|\s|>)/);
      expect(tag).not.toContain('aria-describedby');
    }
  });

  it('shows the Read-only label beside the h2 for members only, as Loot does', () => {
    expect(text(html(false))).toMatch(new RegExp(`ready ${guildReadOnlyLabel}`));
    expect(text(html(true))).not.toContain(guildReadOnlyLabel);
  });

  it('gives a member no sentence and no Nudge', () => {
    const markup = html(false);
    expect(markup).not.toContain('guild-readiness-plan-gate');
    expect(nudges(markup)).toHaveLength(0);
  });
});

describe('GuildReadiness next-raid filter', () => {
  const raid = {
    id: 7,
    title: "Onyxia's Lair",
    starts_at: '2026-12-10T20:00:00Z',
    cutoff_at: '2026-12-03T20:00:00Z',
  };
  const base = buildMockReadiness().rows;
  const rows = [
    { ...base[0], no_export: false, synced_before_cutoff: true, logged_at: '2026-12-01T20:00:00Z' },
    { ...base[1], no_export: true, synced_before_cutoff: null },
  ];

  function filtered(nextRaidOnly: boolean, shown = rows): string {
    return render(GuildReadiness, {
      props: {
        rows: shown,
        officer: true,
        myCharacterKey: null,
        raid,
        nextRaidOnly,
        guildTimezone: 'UTC',
        viewerTimezone: 'UTC',
      },
    }).body;
  }

  it('shows the toggle pressed and the raid in the panel line', () => {
    const markup = filtered(true);
    expect(markup).toContain('aria-pressed="true"');
    const copy = text(markup).replace(/&#39;/g, "'");
    expect(copy).toContain('Next raid only');
    expect(copy).toContain('ready for Thu 10 Dec');
  });

  it('lists a raider with no export by exception, and nothing else about them', () => {
    const markup = filtered(true, [rows[1]]);
    expect(text(markup)).toContain('no export yet');
    expect(text(markup)).not.toContain('upgrade');
  });

  it('shows the toggle unpressed, and says so when nobody signed up', () => {
    expect(filtered(false)).toContain('aria-pressed="false"');
    expect(text(filtered(true, []))).toContain('Nobody signed up for this raid yet.');
  });

  it('shows no toggle without a raid', () => {
    expect(html(true)).not.toContain('guild-readiness-next-raid');
  });
});

describe('GuildReadiness by exception', () => {
  const base = buildMockReadiness().rows[0];
  const clean: GuildReadinessRow = {
    ...base,
    no_export: false,
    synced_before_cutoff: false,
    gear_gap: { upgrades: 0, gain_dps: null, not_sim_checked: 0, unit: null },
    enchants: { missing_slots: [], checked: true },
    consumables: { state: 'stocked' as const },
    talent_points_unspent: 0,
    talent_points_read: true,
    failing: 0,
  };
  function board(shown: GuildReadinessRow[], raidAsks = false): string {
    return render(GuildReadiness, {
      props: {
        rows: shown,
        officer: true,
        myCharacterKey: null,
        raid: raidAsks
          ? {
              id: 7,
              title: "Onyxia's Lair",
              starts_at: '2026-12-10T20:00:00Z',
              cutoff_at: '2026-12-10T19:00:00Z',
              attunement: true,
            }
          : null,
        nextRaidOnly: raidAsks,
        guildTimezone: 'UTC',
        viewerTimezone: 'UTC',
      },
    }).body;
  }

  it('names every shortfall under the raider, and the clean raiders as ready', () => {
    const short = {
      ...clean,
      character_key: 'us/pvp/short',
      name: 'Shorty',
      enchants: { missing_slots: ['main_hand', 'chest'], checked: true },
      consumables: { state: 'short' as const },
      talent_points_unspent: 1,
      failing: 3,
    };
    const markup = board([clean, short]);
    expect(text(markup)).toContain('2 enchants missing, consumables short, 1 talent point unspent');
    expect(text(markup)).toContain('1 of 2 ready');
    expect(text(markup)).toContain('Ready 1');
    expect(markup.match(/data-testid="guild-readiness-nudge-/g)).toHaveLength(1);
  });

  it('reads everyone ready when nobody is short', () => {
    expect(text(board([clean]))).toContain('1 of 1 ready');
    expect(board([clean])).not.toContain('data-testid="guild-readiness-shortfalls"');
  });

  it('reads the raid asks: attunement, flask and food', () => {
    const asks = { ...clean, attuned: false, flask_food: { flask_or_elixir: false, food: true } };
    expect(text(board([asks], true))).toContain('no flask or elixir, not attuned');
  });

  it('puts the leveling characters on their own panel, never graded', () => {
    const low = { ...clean, character_key: 'us/pvp/low', name: 'Lowbie', level: 52 };
    const markup = board([clean, low]);
    expect(text(markup)).toContain('Leveling Lowbie Level 52');
    expect(markup).not.toContain('guild-readiness-nudge-us/pvp/low');
  });
});
