import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { buildMockRecruitCard } from '../../../fixtures/guild/mock-recruit';
import { draftOf, patchOf } from '../../../lib/guild/applications-view';
import RecruitEdit from './RecruitEdit.svelte';

const card = {
  ...buildMockRecruitCard(),
  play_style: 'semi_hardcore' as const,
  loot: 'loot_council' as const,
  language: 'de',
  schedule: [
    { day: 3, start: '19:30', end: '23:00' },
    { day: 4, start: '19:30', end: '23:00' },
  ],
};

describe('RecruitEdit details', () => {
  it('saves play style, loot, language and a schedule from the day chips and hours', () => {
    const draft = {
      ...draftOf(card, null),
      raidDays: [0, 3, 4],
      start: '20:00',
      end: '00:30',
      loot: 'dkp' as const,
    };
    const patch = patchOf(draft);
    expect(patch.play_style).toBe('semi_hardcore');
    expect(patch.loot).toBe('dkp');
    expect(patch.language).toBe('de');
    expect(patch.schedule).toEqual([
      { day: 0, start: '20:00', end: '00:30' },
      { day: 3, start: '20:00', end: '00:30' },
      { day: 4, start: '20:00', end: '00:30' },
    ]);
  });

  it('starts a card with no schedule from 20:00 to 23:00, nothing chosen', () => {
    const draft = draftOf(buildMockRecruitCard(), null);
    expect(draft).toMatchObject({
      raidDays: [],
      start: '20:00',
      end: '23:00',
      playStyle: '',
      loot: '',
      language: 'en',
    });
    expect(patchOf(draft).schedule).toEqual([]);
  });

  it('draws the fields in the open form and the summary when closed', () => {
    const props = { card, roleId: null, recruitHref: '/r', saving: false, line: null, onSave: () => {} };
    const open = render(RecruitEdit, { props: { ...props, editing: true } }).body;
    for (const label of ['Play style', 'Loot rules', 'Language', 'Raid days', 'Starts', 'Ends'])
      expect(open).toContain(label);
    expect(open).toContain('guild-recruit-edit-days');
    const closed = render(RecruitEdit, { props }).body;
    expect(closed).toContain('Semi-hardcore · Loot council · Deutsch');
  });
});
