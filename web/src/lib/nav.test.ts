import { describe, expect, it } from 'vitest';
import { GUILD_PAGES, NAV_FOOTER, NAV_SECTIONS, SETUP_NAV_ITEM, guildPageHref, isCurrent } from './nav';
import { UI_ICONS } from './ui/ui-icons';

const pairs = (doors: readonly { label: string; href: string }[]) => doors.map((d) => [d.label, d.href]);

describe('side nav model', () => {
  it("orders the mock's sections and doors", () => {
    expect(NAV_SECTIONS.map((s) => [s.id, s.label])).toEqual([
      ['tools', undefined],
      ['logs', 'Logs'],
      ['guilds', 'Guilds'],
    ]);
    const [tools, logs, guilds] = NAV_SECTIONS;
    expect(pairs(tools.doors)).toEqual([
      ['Home', '/'],
      ['Best in slot', '/bis'],
      ['Guides', '/guides'],
      ['Tier list', '/tiers'],
      ['Sim', '/sim'],
      ['Planner', '/planner'],
    ]);
    expect(pairs(logs.doors)).toEqual([
      ['Upload a log', '/logs'],
      ['Your reports', '/reports'],
      ['Rankings', '/rankings'],
    ]);
    expect(pairs(guilds.doors)).toEqual([
      ['Recruiting guilds', '/guild'],
      ['Looking for guild', '/looking-for-guild'],
    ]);
    expect(pairs(NAV_FOOTER)).toEqual([
      ['Get set up', '/setup'],
      ['Account', '/account'],
    ]);
    expect(NAV_FOOTER[0].href).toBe(SETUP_NAV_ITEM.href);
  });

  it('gives every door and guild page an icon from the owner set', () => {
    const icons = [
      ...NAV_SECTIONS.flatMap((s) => s.doors.map((d) => d.icon)),
      ...NAV_FOOTER.map((d) => d.icon),
      ...GUILD_PAGES.map((p) => p.icon),
    ];
    for (const icon of icons) expect(UI_ICONS[icon], icon).toBeDefined();
  });

  it('has no door that starts with /premium (every tool is free)', () => {
    const hrefs = [...NAV_SECTIONS.flatMap((s) => s.doors), ...NAV_FOOTER].map((d) => d.href);
    expect(hrefs.filter((href) => href.startsWith('/premium'))).toEqual([]);
  });

  it('marks a sub-path current for its door and Home only on /', () => {
    const guides = NAV_SECTIONS[0].doors[2];
    const home = NAV_SECTIONS[0].doors[0];
    expect(isCurrent(guides, '/guides/mage/fire')).toBe(true);
    expect(isCurrent(guides, '/guidesx')).toBe(false);
    expect(isCurrent(home, '/')).toBe(true);
    expect(isCurrent(home, '/bis')).toBe(false);
  });

  it("marks Recruiting guilds on the directory alone, never on a guild's own page", () => {
    const recruiting = NAV_SECTIONS[2].doors[0];
    expect(isCurrent(recruiting, '/guild')).toBe(true);
    expect(isCurrent(recruiting, '/guild/')).toBe(true);
    expect(isCurrent(recruiting, '/guild?role=healer')).toBe(true);
    expect(isCurrent(recruiting, '/guild/us/pvp/olympus-xxvii')).toBe(false);
    expect(isCurrent(recruiting, '/guild/us/pvp/olympus-xxvii/raids/7')).toBe(false);
  });

  it("lists the guild's pages, Analytics and Settings for officers only", () => {
    expect(GUILD_PAGES.map((p) => p.label)).toEqual([
      'Overview',
      'Raids',
      'Roster',
      'Applications',
      'Loot',
      'Readiness',
      'Analytics',
      'Support',
      'Settings',
    ]);
    expect(GUILD_PAGES.filter((p) => p.officer).map((p) => p.id)).toEqual(['analytics', 'settings']);
  });

  it('links a guild page as a hash tab, Applications as its sub-route', () => {
    const g = '/guild/us/normal/censored';
    const byId = (id: string) => GUILD_PAGES.find((p) => p.id === id)!;
    expect(guildPageHref(g, byId('overview'), false)).toBe(g);
    expect(guildPageHref(g, byId('raids'), false)).toBe(`${g}#raids`);
    expect(guildPageHref(g, byId('applications'), false)).toBe(`${g}/recruit`);
    expect(guildPageHref(g, byId('applications'), true)).toBe(`${g}/applications`);
  });
});
