// web/src/lib/guild/role-parity.test.ts
// The cross-surface role parity check (dark ledger final gate): the one fixture raid gives the same
// role numbers on the web comp as on the Discord post's headings, the addon roster payload, iOS and
// Android. Each surface's test reads docs/contracts/fixtures/role-parity.json and its raid.
import { describe, expect, it } from 'vitest';
import parity from '../../../../docs/contracts/fixtures/role-parity.json';
import fixture from '../../../../docs/contracts/fixtures/app/guild.raid.json';
import type { GuildRaidGroup, GuildRaidView } from './api';
import type { GuildCompRole } from './overview-api';
import { compCopy, raidCopy } from './raid-copy';
import { lateRoles, raidBreakdownParts, rowGroup } from './raid-comp';

const raid = fixture.data as unknown as GuildRaidView;

const ROLE_GROUPS: readonly (readonly [GuildCompRole, GuildRaidGroup])[] = [
  ['tanks', 'tank'],
  ['healers', 'healer'],
  ['melee', 'melee'],
  ['ranged', 'ranged'],
];

describe('role parity across the surfaces', () => {
  it('reads the parity file’s raid', () => {
    expect(parity.raid).toBe('app/guild.raid.json');
  });

  it('counts each role Going only, from the sign-ups and from the API counts alike', () => {
    for (const [role, group] of ROLE_GROUPS) {
      const going = raid.signups.filter((row) => row.state === 'in' && rowGroup(row) === group).length;
      expect(going, role).toBe(parity.going[role]);
      expect(raid.counts[role], role).toBe(parity.going[role]);
    }
  });

  it('puts each role’s late beside it, from late_groups and from the rows alike', () => {
    expect(raid.counts.late_groups).toEqual(parity.late);
    expect(lateRoles(raid.signups)).toEqual(parity.late);
  });

  it('draws those numbers in the comp’s count line', () => {
    const withLate = (clause: string, late: number): string =>
      late > 0 ? `${clause} (${raidCopy.roleLate(late)})` : clause;
    expect(raidBreakdownParts(raid)).toEqual([
      withLate(compCopy.tanks(parity.going.tanks), parity.late.tanks),
      withLate(compCopy.healers(parity.going.healers), parity.late.healers),
      withLate(compCopy.melee(parity.going.melee), parity.late.melee),
      withLate(compCopy.ranged(parity.going.ranged), parity.late.ranged),
    ]);
  });
});
