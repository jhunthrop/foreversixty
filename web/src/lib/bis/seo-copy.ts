// web/src/lib/bis/seo-copy.ts
// What a BiS spec page and its pre-raid page (lib/bis/band-path.ts) tell a search engine and say in
// their h1: spec before class, the way players search ("Fury Warrior BiS"), "Pre-Raid" only while
// the level 60 list holds no raid drop (page-server.ts bisPreRaid).
import { MAX_BAND } from './band-levels';

export interface BisSeoSubject {
  /** The spec as a player names it in full, the catalogue's `full_name` ("Fury Warrior"). */
  fullName: string;
  /** The level 60 list holds no raid drop. */
  preRaid: boolean;
}

const GAME = 'WoW Forever';

function who({ fullName }: BisSeoSubject): string {
  return fullName;
}

export const bisSeoCopy = {
  /** The spec's level 60 raid page: "Fury Warrior BiS: Pre-Raid, Level 60, WoW Forever". */
  specTitle: (subject: BisSeoSubject): string =>
    `${who(subject)} BiS: ${subject.preRaid ? 'Pre-Raid, ' : ''}Level ${MAX_BAND}, ${GAME}`,
  /** The h1, one line at 1440 for every spec (the longest, "Marksmanship Hunter BiS", is 470 px of
   *  the head's 520): "Fury Warrior BiS". */
  heading: (subject: BisSeoSubject): string => `${who(subject)} BiS`,
  /** The head's meta line under the h1: "Best in slot · Level 60", "Pre-raid best in slot · Level 60". */
  meta: (subject: BisSeoSubject): string =>
    `${subject.preRaid ? 'Pre-raid best in slot' : 'Best in slot'} · Level ${MAX_BAND}`,
  /** The pre-raid list's own page (/pre-raid): "Fury Warrior Pre-Raid BiS, WoW Forever". */
  preRaidTitle: (subject: BisSeoSubject): string => `${who(subject)} Pre-Raid BiS, ${GAME}`,
  preRaidDescription: (subject: BisSeoSubject): string =>
    `${who(subject)} pre-raid best in slot gear at level ${MAX_BAND} in ${GAME}: no raid or high-rank PvP pieces, every slot ranked by the simulator, with the dungeon, quest or vendor each item comes from.`,
  preRaidCrumb: (subject: BisSeoSubject): string => `${who(subject)} Pre-Raid BiS`,
  specDescription: (subject: BisSeoSubject): string =>
    `${who(subject)} ${subject.preRaid ? 'pre-raid ' : ''}best in slot gear at level ${MAX_BAND} for ${GAME}: every slot ranked by the simulator, with where each item comes from.`,
} as const;
