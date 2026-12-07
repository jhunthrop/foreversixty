// web/src/components/guild/GuildAnalytics.test.ts
// The Analytics tab rendered with svelte/server, and its words: 30 daily bars, the comparison
// line, the class mix as the API sends it (classes under 3 viewers never arrive), the locked line.
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import {
  classRows,
  compareLine,
  compareRatio,
  dayBarLine,
  dayBars,
  lockedLine,
  type GuildAnalytics as Analytics,
} from '../../lib/guild/analytics';
import GuildAnalytics from './GuildAnalytics.svelte';

// The spec catalogue is generated data; the words here only need the two names.
vi.mock('../../lib/sim/spec-label', () => ({
  classDisplayName: (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1),
  specLabel: (key: string) => (key === 'priest-holy' ? 'Holy Priest' : key),
}));

const DAYS = Array.from({ length: 30 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 10, 7 + i)).toISOString().slice(0, 10),
  page_views: i === 29 ? 10 : 1,
  card_views: i === 29 ? 10 : 0,
}));

const OPEN: Analytics = {
  locked: false,
  days: DAYS,
  page_views: 39,
  card_views: 10,
  applications: 2,
  classes: [{ class: 'priest', viewers: 4, specs: [{ spec: 'priest-holy', viewers: 3 }] }],
  compare: { page_views: 39, median: 20, guilds: 12, region: 'us', ruleset: 'normal' },
};

function text(markup: string): string {
  return markup
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('GuildAnalytics', () => {
  it('draws 30 daily bars, the totals, the comparison and the class mix', () => {
    const markup = render(GuildAnalytics, {
      props: { analytics: OPEN, guildPath: '/guild/us/normal/censored' },
    }).body;
    expect(markup.match(/role="listitem"/g)).toHaveLength(30);
    const words = text(markup);
    expect(words).toContain('Applications started');
    expect(markup).toContain('href="/guild/us/normal/censored/applications"');
    expect(words).toContain('39 page views against a median of 20 for 12 recruiting guilds on US Normal.');
    expect(words).toContain('Priest');
    expect(words).not.toContain('—');
    expect(words).not.toContain('impression');
    expect(words).toContain('Times your card was shown');
    expect(words).toContain('Page views Card shown in Recruiting guilds');
    expect(markup.match(/tabindex="0"/g)).toHaveLength(1);
  });

  it('names the level that opens it below level II and links the Support tab', () => {
    const markup = render(GuildAnalytics, {
      props: {
        analytics: { locked: true, unlock_level: 2, page_views: 0, card_views: 0, applications: 0 },
        guildPath: '/guild/us/normal/censored',
      },
    }).body;
    expect(text(markup)).toContain(lockedLine(2));
    expect(markup).toContain('href="/guild/us/normal/censored#support"');
    expect(markup).not.toContain('role="listitem"');
  });
});

describe('analytics words', () => {
  it('scales the bars to the busiest day', () => {
    const bars = dayBars(DAYS);
    expect(bars).toHaveLength(30);
    expect(bars[29].pageHeight + bars[29].cardHeight).toBe(1);
    expect(bars[0].pageHeight).toBeCloseTo(1 / 20);
  });

  it('says when no peer recruits', () => {
    const c = { page_views: 1, median: null, guilds: 0, region: 'eu', ruleset: 'hardcore' };
    expect(compareLine(c)).toBe('1 page view. No other EU Hardcore guild is recruiting yet.');
    expect(compareRatio(c)).toBeNull();
  });

  it('names the specs among a class', () => {
    expect(classRows(OPEN.classes ?? [])[0].specs).toBe('Holy Priest 3');
  });

  it('reads level II in the locked line', () => {
    expect(lockedLine(2)).toBe('Analytics open at Level II: who looked at your guild and how you compare.');
  });
});

describe('dayBarLine', () => {
  it('reads one day for the tooltip', () => {
    const [bar] = dayBars([{ day: '2026-11-07', page_views: 12, card_views: 1 }]);
    expect(dayBarLine(bar)).toBe('Sat 7 Nov · 12 page views · card shown 1 time');
  });
});
