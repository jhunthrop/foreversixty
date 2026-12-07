// web/src/lib/topbar/boost.ts
// The Boost control and its popover (spec 2026-12-07-top-bar.md 4.3 and 5.3), pure: the bar's word
// ("Boost" for a viewer not supporting, "Level II" for one who is), the tooltip that is also the
// accessible name, the track's ticks and the "Hide from the bar" choice, kept per account in local
// storage.
import { SUPPORT, TOP_LEVEL_BOOSTS, levelNumeral, nextLevel } from '../support';
import type { SupportView } from '../support-api';
import { topbarCopy } from './copy';

/** True when the viewer gives the guild at least one boost. */
export function isSupporting(view: SupportView): boolean {
  return view.mine !== null && view.mine.boosts > 0;
}

/** The bar's word. */
export function boostWord(view: SupportView): string {
  return isSupporting(view) && view.level > 0 ? `Level ${levelNumeral(view.level)}` : topbarCopy.boost;
}

/** "Censored, level II, 6 of 10 boosts". */
export function boostTip(guild: string, view: SupportView): string {
  const level = view.level > 0 ? levelNumeral(view.level) : '0';
  return `${guild}, level ${level}, ${view.boosts} of ${TOP_LEVEL_BOOSTS} boosts`;
}

/** The tooltip plus the viewer's state: the control's accessible name. */
export function boostName(guild: string, view: SupportView): string {
  return `${boostTip(guild, view)}. ${isSupporting(view) ? 'You support it.' : topbarCopy.boost}`;
}

/** "Level II · 6 boosts" under the popover's name; "6 boosts" at level 0. */
export function boostHeadLine(view: SupportView): string {
  const boosts = `${view.boosts} boost${view.boosts === 1 ? '' : 's'}`;
  return view.level > 0 ? `Level ${levelNumeral(view.level)} · ${boosts}` : boosts;
}

export interface TrackTick {
  /** 0 to 100 along the track. */
  at: number;
  label: string;
}

/** "0", "I · 3", "II · 5", "III · 10" along the track. */
export function trackTicks(): readonly TrackTick[] {
  const top = TOP_LEVEL_BOOSTS > 0 ? TOP_LEVEL_BOOSTS : 1;
  return [
    { at: 0, label: '0' },
    ...SUPPORT.levels.map((t) => ({
      at: Math.round((t.boosts / top) * 100),
      label: `${levelNumeral(t.level)} · ${t.boosts}`,
    })),
  ];
}

/** The next level's line and perks, or null at the top level. */
export function nextPerks(
  view: SupportView,
): { more: number; level: string; perks: readonly string[] } | null {
  const next = nextLevel(view.boosts);
  if (next === null) return null;
  const perks = view.perks[String(next.level)] ?? SUPPORT.perks[String(next.level)] ?? [];
  return { more: next.boostsNeeded, level: levelNumeral(next.level), perks };
}

/** The local storage key that keeps the control folded, per account. */
export function hiddenKey(userId: number): string {
  return `fs.topbar.boostHidden.${userId}`;
}

export interface FlagStore {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export function readHidden(store: FlagStore, userId: number): boolean {
  try {
    return store.getItem(hiddenKey(userId)) === '1';
  } catch {
    return false;
  }
}

export function writeHidden(store: FlagStore, userId: number, hidden: boolean): void {
  try {
    if (hidden) store.setItem(hiddenKey(userId), '1');
    else store.removeItem(hiddenKey(userId));
  } catch {
    // Storage unavailable: the choice lasts this page only.
  }
}
