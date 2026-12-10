import { describe, expect, it } from 'vitest';
import { reportHeading } from './heading';

const fights = (count: number) => Array.from({ length: count }, () => ({ start: '2026-09-17T20:10:04Z' }));

describe('reportHeading', () => {
  it('is the upload’s title when it has one, then the zone and the night’s date', () => {
    expect(
      reportHeading({ title: 'Friday raid', zone: 'Sanguine Depths', created_at: '', fights: fights(2) }),
    ).toBe('Friday raid');
    expect(
      reportHeading(
        { title: '', zone: 'Sanguine Depths', created_at: '', fights: fights(2) },
        undefined,
        'UTC',
      ),
    ).toBe('Sanguine Depths · 17 Sep 2026');
    expect(reportHeading({ title: '', zone: 'Sanguine Depths', created_at: '', fights: [] })).toBe(
      'Sanguine Depths',
    );
  });
  it('is the log’s date and fight count when there is neither', () => {
    const heading = reportHeading({
      title: '',
      zone: '',
      created_at: '2026-10-19T00:00:00Z',
      fights: fights(42),
    });
    expect(heading).toMatch(/^17 Sep 2026 · 42 fights$/);
  });
  it('falls back to the upload date for a report with no fights yet', () => {
    expect(
      reportHeading(
        { title: '', zone: '', created_at: '2026-10-19T00:00:00Z', fights: [] },
        undefined,
        'UTC',
      ),
    ).toMatch(/^19 Oct 2026 · 0 fights$/);
  });
  it('leads with the logging character when the report is credited, and only then', () => {
    const meta = { title: '', zone: '', created_at: '2026-10-20T09:00:00Z', fights: [] };
    expect(reportHeading(meta, 'Bow Jackzon', 'UTC')).toMatch(/^Bow Jackzon · 20 Oct 2026 · 0 fights$/);
    expect(reportHeading(meta, undefined, 'UTC')).toMatch(/^20 Oct 2026 · 0 fights$/);
    expect(reportHeading({ ...meta, title: 'Friday raid' }, 'Bow Jackzon')).toBe('Friday raid');
  });
  it('dates the night on the viewer’s calendar and counts boss pulls, not trash (raid log spec 2026-12-09)', () => {
    const night = {
      title: '',
      zone: '',
      created_at: '2026-12-10T01:06:57Z',
      fights: [
        { start: '2026-12-10T01:11:01Z', kind: 'encounter' },
        { start: '2026-12-10T01:28:30Z', kind: 'trash' },
        { start: '2026-12-10T01:36:47Z', kind: 'encounter' },
      ],
    };
    expect(reportHeading(night, 'Go Hogs', 'America/Chicago')).toBe('Go Hogs · 9 Dec 2026 · 2 boss pulls');
  });
});
