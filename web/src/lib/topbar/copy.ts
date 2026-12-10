// web/src/lib/topbar/copy.ts
// The top bar's words (spec 2026-12-07-top-bar.md sections 4 and 5), in one place: the labels,
// the panels' headings and states, the count pill and the accessible names. Game words, no
// explainers.
import {
  sharedRaidAnswerBench,
  sharedRaidAnswerCant,
  sharedRaidAnswerGoing,
  sharedRaidAnswerLate,
  sharedRaidAnswerMaybe,
} from '../copy/shared/raid.generated';
import type { SignupState } from './api-types';

/** The pill caps at this; above it, `99+`. */
export const PILL_MAX = 99;

export const topbarCopy = {
  searchPlaceholder: 'Search characters and guilds',
  searchLabel: 'Search characters and guilds',
  searchOpen: 'Search',
  searchClose: 'Close search',
  charactersGroup: 'Characters',
  guildsGroup: 'Guilds',
  /** The typeahead's footer: the row that opens the full lookup (spec 4.2). */
  allResults: (query: string): string => `Enter looks up characters named ${query}`,
  notifications: 'Notifications',
  messages: 'Messages',
  /** The Messages button's tooltip (ruling 13.5). */
  messagesTip: 'Messages',
  markAllRead: 'Mark all read',
  nextRaid: 'Next raid',
  nothingNew: 'Nothing new',
  noMessages: 'No messages',
  notificationsFailed: 'Notifications did not load.',
  messagesFailed: 'Messages did not load.',
  showOlder: 'Show older',
  settings: 'Notification settings',
  settingsHref: '/account#notifications',
  allApplications: 'All applications',
  filters: 'Notification filters',
  panelTabs: 'Notifications and messages',
  you: 'You: ',
  andEarlier: (n: number): string => `and ${n} earlier update${n === 1 ? '' : 's'}`,
  boost: 'Boost',
  /** The nav and drawer card's button: "Boost Culture" (book spec 5). */
  boostGuild: (guild: string): string => `Boost ${guild}`,
  boostFailed: 'Boosts did not load.',
  hideFromBar: 'Hide from the bar',
  showInBar: 'Show in the bar',
  levelsAndPerks: 'Levels and perks',
  change: 'Change',
  topLevel: 'Level III, the top level',
  supportedBy: 'Supported by',
  andMore: (n: number): string => `and ${n} more`,
  menu: 'Menu',
} as const;

/** The pill's text: nothing at 0, the number to 99, then `99+`. */
export function pillText(n: number): string {
  if (!(n > 0)) return '';
  return n > PILL_MAX ? `${PILL_MAX}+` : String(Math.floor(n));
}

/** "Notifications, 3 unread"; the bare label at 0. */
export function countedName(label: string, n: number): string {
  return n > 0 ? `${label}, ${n} unread` : label;
}

/** The polite live line when the count rises while the page is open; empty otherwise. */
export function risingLine(before: number | null, after: number): string {
  if (before === null || after <= before) return '';
  const added = after - before;
  return `${added} new notification${added === 1 ? '' : 's'}`;
}

export type StateTone = 'in' | 'answer' | 'plain';

/** The viewer's sign-up in the shared answer words (Going, Late, Bench, Maybe, Can't); gold
 *  "Sign up" while unanswered. */
export function signupWord(state: SignupState | null): { word: string; tone: StateTone } {
  switch (state) {
    case 'in':
      return { word: sharedRaidAnswerGoing, tone: 'in' };
    case 'late':
      return { word: sharedRaidAnswerLate, tone: 'plain' };
    case 'bench':
      return { word: sharedRaidAnswerBench, tone: 'plain' };
    case 'maybe':
      return { word: sharedRaidAnswerMaybe, tone: 'plain' };
    case 'out':
      return { word: sharedRaidAnswerCant, tone: 'plain' };
    default:
      return { word: 'Sign up', tone: 'answer' };
  }
}
