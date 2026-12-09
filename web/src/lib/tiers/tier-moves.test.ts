// web/src/lib/tiers/tier-moves.test.ts
// Each spec's move since the previous build (owner 2026-12-08): places gained or lost and the change
// in its figure, shared by the tier list and Home's tier moves.
import { describe, expect, it } from 'vitest';
import { oneDecimal } from '../format/number';
import {
  anyMoved,
  moveCell,
  moveDelta,
  movesKey,
  moveCompact,
  moveTone,
  moveLabel,
  moveText,
  movesSince,
  tierMoves,
  type MoveRow,
} from './tier-moves';

const row = (classSlug: string, specSlug: string, rank: number, metric: number): MoveRow => ({
  classSlug,
  specSlug,
  rank,
  metric,
});

const previous = [
  row('druid', 'feral', 1, 1090),
  row('hunter', 'marksmanship', 2, 1020),
  row('warrior', 'fury', 3, 1040),
];
const current = [
  row('druid', 'feral', 1, 1100.7),
  row('warrior', 'fury', 2, 1053.1),
  row('hunter', 'marksmanship', 3, 1015.6),
  row('rogue', 'combat', 4, 922.4),
];

describe('tierMoves', () => {
  const moves = tierMoves(current, previous);

  it('counts places gained and lost, and the change in the figure', () => {
    expect(moves.get('warrior/fury')).toEqual({
      key: 'warrior/fury',
      rankChange: 1,
      metricChange: 1053.1 - 1040,
    });
    expect(moves.get('hunter/marksmanship')?.rankChange).toBe(-1);
    expect(moves.get('druid/feral')?.rankChange).toBe(0);
  });

  it('marks a spec the previous list lacks as new, with no change', () => {
    expect(moves.get('rogue/combat')).toEqual({ key: 'rogue/combat', rankChange: null, metricChange: null });
  });

  it('keys every current row and nothing else', () => {
    expect([...moves.keys()]).toEqual(['druid/feral', 'warrior/fury', 'hunter/marksmanship', 'rogue/combat']);
  });
});

describe('the move in text', () => {
  const moves = tierMoves(current, previous);
  const fury = moves.get('warrior/fury')!;
  const mm = moves.get('hunter/marksmanship')!;
  const feral = moves.get('druid/feral')!;
  const combat = moves.get('rogue/combat')!;

  it('is an arrow and a number, a dash when held, New when new', () => {
    expect(moveText(fury)).toBe('▲1');
    expect(moveText(mm)).toBe('▼1');
    expect(moveText(feral)).toBe('–');
    expect(moveText(combat)).toBe('New');
  });

  it('signs the change in the figure with a true minus', () => {
    expect(moveDelta(fury, oneDecimal)).toBe('+13.1');
    expect(moveDelta(mm, oneDecimal)).toBe('−4.4');
    expect(moveDelta(combat, oneDecimal)).toBe('');
    expect(moveDelta({ key: 'x', rankChange: 0, metricChange: 0.01 }, oneDecimal)).toBe('0.0');
  });

  it('names the direction and says it in words', () => {
    expect([fury, mm, feral, combat].map((m) => moveTone(m, oneDecimal))).toEqual([
      'better',
      'worse',
      'better',
      'new',
    ]);
    // Damage taken: a held tank taking more is worse news, though the figure went up.
    expect(moveTone(feral, oneDecimal, true)).toBe('worse');
    expect(moveTone({ key: 'x', rankChange: 0, metricChange: 0.01 }, oneDecimal)).toBe('held');
    expect(moveLabel(fury, 'DPS', oneDecimal)).toBe('Up 1 place, +13.1 DPS');
    expect(moveLabel(mm, 'DPS', oneDecimal)).toBe('Down 1 place, −4.4 DPS');
    expect(moveLabel(combat, 'DPS', oneDecimal)).toBe('New on this list');
  });

  it('writes the wide cell: places, then a shown change; a held spec its change alone', () => {
    expect(moveCell(fury, oneDecimal)).toBe('▲1 +13.1');
    expect(moveCell({ key: 'x', rankChange: 2, metricChange: 0 }, oneDecimal)).toBe('▲2');
    expect(moveCell(feral, oneDecimal)).toBe('+10.7');
    expect(moveCell({ key: 'x', rankChange: 0, metricChange: 0.01 }, oneDecimal)).toBe('–');
    expect(moveCell(combat, oneDecimal)).toBe('New');
  });

  it('gives a narrow row the places, or the same held figure as the wide cell', () => {
    expect(moveCompact(fury, oneDecimal)).toBe('▲1');
    expect(moveCompact(feral, oneDecimal)).toBe('+10.7');
    expect(moveCompact({ key: 'x', rankChange: 0, metricChange: 0 }, oneDecimal)).toBe('–');
    expect(moveCompact(combat, oneDecimal)).toBe('New');
  });

  it('says whether anything on the list moved', () => {
    const still = { key: 'x', rankChange: 0, metricChange: 0.02 };
    expect(anyMoved([still, still], oneDecimal)).toBe(false);
    expect(anyMoved([still, fury], oneDecimal)).toBe(true);
    expect(anyMoved([combat], oneDecimal)).toBe(true);
  });

  it('keys the column in the role unit', () => {
    expect(movesKey('taken / s')).toBe('▲▼ places, then taken / s');
  });

  it('says what it compares against', () => {
    expect(movesSince({ build: '1.60.1.71309', liveAt: new Date('2026-12-07T00:15:58Z') })).toBe(
      'Since build 1.60.1.71309 went live, 7 Dec',
    );
  });
});
