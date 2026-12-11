// web/src/lib/bis/landing-bands.ts
// The /bis landing's one level (raid first): best in slot is the level 60 list, so a character
// counts against it only at 60.
import { MAX_BAND } from './band-levels';

/** The level the head's BiS answer starts at. */
export const FIRST_BAND_LEVEL = MAX_BAND;

/** The band a character counts against: 60 at the cap; undefined below it or of unknown level. */
export function characterBand(level: number | undefined): number | undefined {
  return level !== undefined && level >= MAX_BAND ? MAX_BAND : undefined;
}
