import { describe, expect, it } from 'vitest';
import { bandTreeRanksFrom } from './tree-ranks';

describe('bandTreeRanksFrom', () => {
  it('splits a band talents string into one base-36 digit array per tree', () => {
    expect(bandTreeRanksFrom('503200000-0-0')).toEqual([[5, 0, 3, 2, 0, 0, 0, 0, 0], [0], [0]]);
  });

  it('reads base 36, so a rank above nine is a letter', () => {
    expect(bandTreeRanksFrom('c-0-0')).toEqual([[12], [0], [0]]);
  });
});
