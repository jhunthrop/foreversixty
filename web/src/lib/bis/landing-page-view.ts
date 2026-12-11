// web/src/lib/bis/landing-page-view.ts
// What the /bis landing shows outside the head's answer, as one pure decision: which faction the
// spec links carry and which spec row is "Yours". Re-derived whenever the header selector changes
// character.
import type { Faction } from './types';

/** The part of the selected character the page below the head needs. */
export interface LandingCharacter {
  faction: Faction | undefined;
  /** Undefined while the character has no spec the site knows. */
  specKey: string | undefined;
}

export interface LandingPageView {
  /** Undefined signed out: the links then carry none and the spec page's default stands. */
  faction: Faction | undefined;
  yoursSpecKey: string | undefined;
}

export function landingPageView(character: LandingCharacter | null): LandingPageView {
  return { faction: character?.faction, yoursSpecKey: character?.specKey };
}
