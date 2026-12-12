// web/src/lib/report/death-order.ts
// A player who dies twice in one pull was raised in between (a battle res, a Soulstone, an Ankh):
// the Deaths tab says which death of theirs each row is from the second on (wow-player r6 SHOULD 5).
// The log's casts carry no target, so the raise itself is never named, only that it happened.
import type { Death } from './types';

/** A death's key in a list: the player, the pull it was in (the night fold's label) and when. */
export function deathKey(death: Pick<Death, 'guid' | 'at_ms' | 'label'>): string {
  return `${death.label ?? ''}|${death.guid}|${death.at_ms}`;
}

/** Which death of the player's in its pull each one is, 1-based, by time. */
export function deathOrdinals(
  deaths: readonly Pick<Death, 'guid' | 'at_ms' | 'label'>[],
): Map<string, number> {
  const seen = new Map<string, number>();
  const out = new Map<string, number>();
  for (const death of [...deaths].sort((a, b) => a.at_ms - b.at_ms)) {
    const player = `${death.label ?? ''}|${death.guid}`;
    const nth = (seen.get(player) ?? 0) + 1;
    seen.set(player, nth);
    out.set(deathKey(death), nth);
  }
  return out;
}

const SUFFIX: Readonly<Record<number, string>> = { 1: 'st', 2: 'nd', 3: 'rd' };

/** "2nd death", "3rd death"; null for a first death, which needs no mark. */
export function repeatDeathLabel(nth: number | undefined): string | null {
  if (nth === undefined || nth < 2) return null;
  const teen = nth % 100 >= 11 && nth % 100 <= 13;
  return `${nth}${teen ? 'th' : (SUFFIX[nth % 10] ?? 'th')} death`;
}
