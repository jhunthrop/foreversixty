// web/src/components/support/support.test.ts
// The support surfaces rendered with svelte/server: the badge, the nav card, the Support tab's
// levels and supporters, the buy block for a member, a supporter and a visitor, and the header's
// "Supported by" line.
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { SupportView } from '../../lib/support-api';
import GuildSupport from './GuildSupport.svelte';
import SupportControls from './SupportControls.svelte';
import SupportedBy from './SupportedBy.svelte';
import SupportProgress from './SupportProgress.svelte';
import SupportSeal from './SupportSeal.svelte';
import { SUPPORT_SEAL_SIZES } from '../../lib/support';

const SUPPORTERS = [
  { character: 'Uzi', class: 'warrior', boosts: 3, level: 2 },
  { character: 'Frickin', class: 'hunter', boosts: 1, level: 3 },
  { character: 'Roy', class: 'hunter', boosts: 1, level: 2 },
  { character: 'Solenne', class: 'priest', boosts: 1, level: 2 },
];

function view(over: Partial<SupportView> = {}): SupportView {
  return {
    level: 2,
    boosts: 6,
    override: null,
    supporter_role_id: null,
    next: { level: 3, boosts_needed: 4 },
    supporters: SUPPORTERS,
    mine: null,
    price_cents: 350,
    currency: 'usd',
    max_boosts: 10,
    levels: [
      { level: 1, boosts: 3 },
      { level: 2, boosts: 5 },
      { level: 3, boosts: 10 },
    ],
    perks: {},
    ...over,
  };
}

const doc = (body: string): Document => new JSDOM(body).window.document;
const byTestid = (d: Document, id: string): Element | null => d.querySelector(`[data-testid="${id}"]`);

describe('SupportSeal', () => {
  it('draws the level seal, named "Level II", and nothing at level 0', () => {
    const d = doc(render(SupportSeal, { props: { level: 2, size: 56 } }).body);
    expect(d.querySelector('img')?.getAttribute('src')).toBe('/art/boost/boost-2-large-128.webp');
    expect(d.querySelector('img')?.getAttribute('alt')).toBe('Level II');
    expect(render(SupportSeal, { props: { level: 0 } }).body).not.toContain('<img');
  });

  it('takes a caller label as its accessible name', () => {
    const d = doc(render(SupportSeal, { props: { level: 3, size: 32, label: 'Boost level III' } }).body);
    expect(d.querySelector('img')?.getAttribute('alt')).toBe('Boost level III');
  });

  it('is never drawn below 24 CSS px (book spec 3.6)', () => {
    expect(Math.min(...SUPPORT_SEAL_SIZES)).toBe(24);
  });
});

describe('SupportProgress', () => {
  it("boosts through the guild's Support tab, with its level and line", () => {
    const d = doc(
      render(SupportProgress, {
        props: { href: '/guild/us/normal/censored', guildName: 'Censored', status: 'ready', view: view() },
      }).body,
    );
    expect(byTestid(d, 'nav-support')?.querySelector('a')?.getAttribute('href')).toBe(
      '/guild/us/normal/censored#support',
    );
    expect(byTestid(d, 'nav-support')?.textContent).toContain('Level II');
    expect(byTestid(d, 'nav-support-line')?.textContent?.trim()).toBe('6 boosts · 4 more for level III');
  });
  it('reads Boost with the level I seal at level 0', () => {
    const d = doc(
      render(SupportProgress, {
        props: {
          href: '/guild/us/normal/censored',
          guildName: 'Censored',
          status: 'ready',
          view: { ...view(), level: 0 },
        },
      }).body,
    );
    expect(byTestid(d, 'nav-support')?.textContent).toContain('Boost');
    expect(d.querySelector('img')?.getAttribute('src')).toBe('/art/boost/boost-1-tiny-48.webp');
    expect(d.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(d.querySelector('.boost-ring')).toBeNull();
  });
});

describe('GuildSupport', () => {
  it('shows the boosts to level III, the supporters and each level state', () => {
    const d = doc(
      render(GuildSupport, {
        props: { guildId: 7, guildName: 'Censored', view: view(), characters: [], onView: () => {} },
      }).body,
    );
    expect(byTestid(d, 'support-boosts-line')?.textContent).toContain('4 more for level III');
    expect(d.querySelectorAll('[data-testid="support-supporters"] > li')).toHaveLength(4);
    expect(byTestid(d, 'support-level-2')?.textContent).toContain('Unlocked');
    expect(byTestid(d, 'support-level-3')?.textContent).toContain('4 to go');
  });

  it("draws each supporter's own badge at 24 px and no boost counts for others", () => {
    const d = doc(
      render(GuildSupport, {
        props: { guildId: 7, guildName: 'Censored', view: view(), characters: [], onView: () => {} },
      }).body,
    );
    const badges = [...d.querySelectorAll('[data-testid="support-supporters"] img')];
    expect(badges.map((b) => b.getAttribute('alt'))).toEqual([
      'Level II',
      'Level III',
      'Level II',
      'Level II',
    ]);
    expect(badges[0]?.getAttribute('width')).toBe('24');
    expect(byTestid(d, 'support-supporters')?.textContent).not.toContain('boost');
    expect(d.querySelectorAll('[data-testid="support-perks-all"] img')).toHaveLength(0);
  });

  it("puts the viewer's own row first, tagged You, with their boosts", () => {
    const mine = {
      character: 'Roy',
      boosts: 1,
      status: 'active',
      renews_at: null,
      cancel_at_period_end: false,
    };
    const d = doc(
      render(GuildSupport, {
        props: { guildId: 7, guildName: 'Censored', view: view({ mine }), characters: [], onView: () => {} },
      }).body,
    );
    const first = d.querySelector('[data-testid="support-supporters"] li');
    expect(first?.getAttribute('data-testid')).toBe('support-supporter-you');
    expect(first?.textContent).toContain('Roy');
    expect(first?.textContent).toContain('You');
    expect(first?.textContent).toContain('1 boost');
  });
});

describe('SupportControls', () => {
  const base = { guildId: 7, guildName: 'Censored', onView: () => {} };

  it('offers a member Boost with 1 to 10 boosts, 1 by default, and a character pick', () => {
    const d = doc(
      render(SupportControls, {
        props: {
          ...base,
          view: view(),
          characters: [
            { key: 'us/normal/frickin', name: 'Frickin' },
            { key: 'us/normal/alt', name: 'Alt' },
          ],
        },
      }).body,
    );
    expect(byTestid(d, 'support-boost')?.textContent?.trim()).toBe('Boost Censored');
    const boosts = d.querySelector(
      '[data-testid="support-boosts"] select, select[data-testid="support-boosts"]',
    );
    const options = [...(boosts?.querySelectorAll('option') ?? [])].map((o) => o.getAttribute('value'));
    expect(options).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    expect(byTestid(d, 'support-total')).toBeNull();
    expect(d.body.innerHTML).toContain('support-character');
  });

  it('shows a supporter their boosts with change and stop', () => {
    const mine = {
      character: 'Frickin',
      boosts: 2,
      status: 'active',
      renews_at: '2027-01-06T00:00:00Z',
      cancel_at_period_end: false,
    };
    const d = doc(render(SupportControls, { props: { ...base, view: view({ mine }), characters: [] } }).body);
    expect(byTestid(d, 'support-mine')?.textContent).toContain('2 boosts');
    expect(byTestid(d, 'support-mine')?.textContent).toContain('Renews 6 Jan');
    expect(byTestid(d, 'support-change')).not.toBeNull();
    expect(byTestid(d, 'support-cancel')).not.toBeNull();
    expect(byTestid(d, 'support-boost')).toBeNull();
  });

  it('tells a visitor only members can boost', () => {
    const d = doc(render(SupportControls, { props: { ...base, view: view(), characters: [] } }).body);
    expect(byTestid(d, 'support-members-only')).not.toBeNull();
    expect(byTestid(d, 'support-boost')).toBeNull();
  });
});

describe('SupportedBy', () => {
  it('lists four names then "and 2 more" for six supporters', () => {
    const six = [
      ...SUPPORTERS,
      { character: 'Ana', class: 'mage', boosts: 1, level: 2 },
      { character: 'Bo', class: 'rogue', boosts: 1, level: 2 },
    ];
    const text = doc(render(SupportedBy, { props: { supporters: six } }).body)
      .body.textContent?.replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe('Supported by Uzi, Frickin, Roy, Solenne and 2 more');
  });

  it('joins the last of a few with "and"', () => {
    const text = doc(render(SupportedBy, { props: { supporters: SUPPORTERS.slice(0, 2) } }).body)
      .body.textContent?.replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe('Supported by Uzi and Frickin');
  });
});
