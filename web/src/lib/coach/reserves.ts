// web/src/lib/coach/reserves.ts
// The no-shift rule (experience spec 4.1): each text slot of a writing review holds a minimum
// height of its lines at its own line height (the opening 26 px, the rest 24 px), so the model's text swaps in without moving the Then label, the
// Doing well label or the card's bottom edge. The classes are literal strings so Tailwind sees
// them: phone first, `md:` for the desktop counts. Measured on the fury fixtures in the report
// column beside the side nav (446 px at 1024, 526 at 1280, 686 at 1440): the counts hold the
// model's text at every desktop width, and Fix first's chips wrap to two 36 px rows below 1440.
import type { CoachReview } from './types';

export type SlotName = 'opening' | 'why' | 'drill' | 'thenWhy' | 'well' | 'chips' | 'links';

export const SLOT_RESERVE: Readonly<Record<SlotName, string>> = {
  opening: 'min-h-[182px] md:min-h-[78px]',
  why: 'min-h-[192px] md:min-h-[96px]',
  drill: 'min-h-[144px] md:min-h-[72px]',
  thenWhy: 'min-h-[120px] md:min-h-[72px]',
  well: 'min-h-[96px] md:min-h-[48px]',
  chips: 'min-h-[94px] md:min-h-[72px]',
  links: 'min-h-[80px] md:min-h-[40px]',
};

/** The slot's reserve class while the review is held at its minimums, nothing otherwise. */
export function slotClass(slot: SlotName, reserved: boolean): string {
  return reserved ? SLOT_RESERVE[slot] : '';
}

/** How many Then and Doing well slots the rule-only rendering fills, and which items carry links. */
export interface Reserve {
  thenCount: number;
  wellCount: number;
  /** Index 0 is Fix first, 1.. are the Then items. */
  links: readonly boolean[];
}

export function reserveFor(review: CoachReview): Reserve {
  return {
    thenCount: review.thenFix.length,
    wellCount: review.doingWell.length,
    links: [review.fixFirst, ...review.thenFix].map((item) => (item?.links.length ?? 0) > 0),
  };
}

/** A later answer never shrinks what an earlier one reserved. */
export function mergeReserve(previous: Reserve | null, next: Reserve): Reserve {
  if (previous === null) return next;
  const length = Math.max(previous.links.length, next.links.length);
  return {
    thenCount: Math.max(previous.thenCount, next.thenCount),
    wellCount: Math.max(previous.wellCount, next.wellCount),
    links: Array.from({ length }, (_, i) => previous.links[i] === true || next.links[i] === true),
  };
}
