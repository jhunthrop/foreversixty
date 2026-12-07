import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { InviteGuild, LfgPlayer } from '../../lib/lfg';
import PlayerCard from './PlayerCard.svelte';

const player: LfgPlayer = {
  character: {
    key: 'us/normal/solenne',
    name: 'Solenne',
    class: 'priest',
    spec: 'priest-holy',
    level: 60,
    faction: 'horde',
    region: 'us',
    ruleset: 'normal',
    path: '/character/us/normal/solenne',
    item_level: 62,
  },
  role: 'healer',
  availability_local: [
    { day: 3, start: '20:00', end: '23:00' },
    { day: 4, start: '20:00', end: '23:00' },
  ],
  note: 'Raided Onyxia every week on my last server.',
  language: 'en',
  play_style: 'semi_hardcore',
  updated_at: '2026-12-09T08:00:00Z',
  best_parse: {
    metric: 'hps',
    value: 465,
    percentile: 91,
    encounter: 'Onyxia',
    report_id: 'r1',
    fight_index: 4,
  },
};

const now = new Date('2026-12-09T12:00:00Z');

const censored: InviteGuild = {
  guild_id: 7,
  name: 'Censored',
  region: 'us',
  ruleset: 'normal',
  faction: 'horde',
};

function card(inviteFrom: InviteGuild[] = [], over: Partial<LfgPlayer> = {}): string {
  return render(PlayerCard, {
    props: { player: { ...player, ...over }, inviteFrom, now, onInvite: async () => undefined },
  }).body;
}

describe('PlayerCard', () => {
  it('shows crest, name, spec, level, the week with its hours and the note', () => {
    const body = card();
    expect(body).toContain('/character/us/normal/solenne');
    expect(body).toContain('Solenne');
    expect(body).toContain('Holy Priest · Healer · Item level 62');
    expect(card([], { character: { ...player.character, level: 58 } })).toContain(
      'Holy Priest · Level 58 · Healer · Item level 62',
    );
    expect(body).toMatch(/Can raid Wed and Thu, (8 to 11 pm|20:00 to 23:00)/);
    expect(body).not.toContain('your time');
    expect(body).toContain('Raided Onyxia every week on my last server.');
    expect(body).toContain('Semi-hardcore');
    expect(body).toContain('Active today');
    expect(body).toMatch(/crest/i);
  });

  it('has no Looking tag and names the realm once', () => {
    const body = card();
    expect(body).not.toContain('>Looking<');
    expect(body.match(/US Normal/g)?.length ?? 0).toBe(1);
  });

  it('shows the best parse linked to its fight', () => {
    const body = card();
    expect(body).toContain('href="/reports/r1?fight=4"');
    expect(body).toContain('Onyxia');
    expect(body).toContain('465 HPS');
    expect(card([], { best_parse: null })).toContain('No boss kills logged');
    const unranked = card([], { best_parse: { ...player.best_parse!, percentile: null } });
    expect(unranked).toContain('aria-label="No parse"');
  });

  it('offers Invite to apply only to an officer of a recruiting guild', () => {
    expect(card()).not.toContain('Invite to apply');
    expect(card([censored])).toContain('Invite to apply');
  });

  it('offers no invite to a character who could never join, and says why', () => {
    const body = card([{ ...censored, faction: 'alliance' }]);
    expect(body).not.toContain('Invite to apply');
    expect(body).toContain('Solenne is Horde; your guild is Alliance.');
    expect(card([{ ...censored, ruleset: 'hardcore' }])).not.toContain('Invite to apply');
    expect(card([{ ...censored, faction: null }])).toContain('Invite to apply');
  });
});
