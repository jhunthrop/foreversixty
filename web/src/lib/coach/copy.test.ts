import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { specCell, specQuoted } from '../../test-support/spec-table';
import { coachCopy, fill, type CoachCopyKey } from './copy';

const SPEC = new URL('../../../../design/specs/2026-10-28-log-coach.md', import.meta.url);
const HEADING = '### 8.2 Web copy';
/** The spec's plan-only rows (Premium upsells and their free variants), gone with the plans on
 *  2026-12-06: every tool is free, so the web never draws them. */
const RETIRED_KEYS = new Set([
  'upgrade',
  'rowFree',
  'rowFreeOne',
  'rowFreeNoFirst',
  'rowFreeNoFirstOne',
  'lastRaidFree',
  'lastRaidFreeOne',
  'lastRaidFreeNoFirst',
  'lastRaidCleanFree',
]);
/** The spec's Premium rows, now every owner's line, under their plan-free names. */
const SPEC_KEY_OF: Readonly<Record<string, string>> = {
  rowFixFirst: 'rowPremium',
  rowNoFirst: 'rowPremiumNoFirst',
  rowNoFirstOne: 'rowPremiumNoFirstOne',
  lastRaidFixFirst: 'lastRaidPremium',
  lastRaidFixFirstOne: 'lastRaidPremiumOne',
  lastRaidFixFirstAll: 'lastRaidPremiumAll',
};
const CODE_KEY_OF = Object.fromEntries(Object.entries(SPEC_KEY_OF).map(([code, spec]) => [spec, code]));

function specKeys(): string[] {
  const text = readFileSync(SPEC, 'utf8');
  const start = text.indexOf(HEADING);
  const end = text.indexOf('### 8.3', start);
  return text
    .slice(start, end)
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('| Key') && !line.startsWith('|---'))
    .map((line) => (line.split('|')[1] ?? '').trim())
    .filter((key) => !RETIRED_KEYS.has(key))
    .map((key) => CODE_KEY_OF[key] ?? key);
}

describe('coachCopy against the experience spec', () => {
  it('holds exactly the keys of section 8.2', () => {
    expect(Object.keys(coachCopy).sort()).toEqual(specKeys().sort());
  });

  it.each(specKeys())('%s is the spec string word for word', (key) => {
    const value = coachCopy[key as CoachCopyKey];
    expect(value).toBe(specCell(SPEC, HEADING, SPEC_KEY_OF[key] ?? key)[0]);
    expect(specQuoted(SPEC, value)).toBe(true);
  });

  it('fills a row line', () => {
    expect(fill(coachCopy.rowFixFirst, { title: 'Bloodthirst: 9 casts lost' })).toBe(
      'Fix first · Bloodthirst: 9 casts lost',
    );
  });

  it('fill leaves an unknown slot visible', () => {
    expect(fill('{a} and {b}', { a: 'x' })).toBe('x and {b}');
  });

  it('no exclamation marks and never "heal more"', () => {
    expect(Object.values(coachCopy).join(' ')).not.toMatch(/!|heal more/i);
  });
});
