// web/src/lib/guild/applications-view.ts
// The officers' applications page as plain data (web layout spec 2026-11-05 §7.2 Applications,
// "Do we take them?"): the applicant's facts line, the decision record, what the bot did on
// Discord in plain words, and the recruiting card's edit (wanted lines, the role id). Pure.
import { MAX_LEVEL } from '../guides/guide-character';
import { classDisplayName } from '../sim/spec-label';
import { SPECS } from '../sim/specs';
import { outputFigure, outputUnit } from './output-figure';
import { parseText } from '../report/format';
import { applicationsCopy as copy } from './recruit-copy';
import type {
  ApplicantBestParse,
  ApplicantCharacter,
  ApplicationDecision,
  OfficerApplication,
  OfficerApplications,
  RecruitCard,
  RecruitPatch,
  RecruitWantedInput,
} from './recruit-api';
import { CLASS_SLUGS } from '../ui/primitives';
import type { LootRule, PlayStyle, RecruitSlot } from './directory';

const SEP = ' · ';

/** The query parameter that opens one application (the bell's and Messages' links, top bar spec 9). */
export const APPLICATION_PARAM = 'app';

/** `?app=31` reads 31; anything else (missing, not a positive whole number) reads null. */
export function focusedApplication(search: string): number | null {
  const raw = new URLSearchParams(search).get(APPLICATION_PARAM);
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return id > 0 ? id : null;
}

/** "465 HPS": the kill's figure with its unit. */
export function killFigure(parse: Pick<ApplicantBestParse, 'metric' | 'value'>): string {
  return `${outputFigure(parse.value)} ${outputUnit(parse.metric)}`;
}

/** "Best kill 91 · 465 HPS", the percentile first when the log ranks it; "" with no kill. The same
 *  words at every width: the desktop column draws the percentile in its parse colour. */
export function bestParseLine(character: ApplicantCharacter): string {
  const parse = character.best_parse;
  if (parse === null) return '';
  const percentile = parse.percentile === null ? '' : `${parseText(parse.percentile)}${SEP}`;
  return `Best kill ${percentile}${killFigure(parse)}`;
}

/** "Holy Paladin · Item level 63 · Best kill 91 · 465 HPS": every figure with its unit named; the level only
 *  under the cap ("Level 58"), where it is news. */
export function applicantFacts(character: ApplicantCharacter): string {
  const who = character.spec_name ?? (character.class === null ? '' : classDisplayName(character.class));
  return [
    who,
    character.level === null || character.level >= MAX_LEVEL ? '' : `Level ${character.level}`,
    character.item_level === null ? '' : `Item level ${character.item_level}`,
    bestParseLine(character),
  ]
    .filter((part) => part !== '')
    .join(SEP);
}

/** Pending applications, oldest first, and the decided ones, newest first, as the API orders them. */
export function splitApplications(list: OfficerApplications): {
  pending: OfficerApplication[];
  decided: OfficerApplication[];
} {
  return {
    pending: list.rows.filter((row) => row.status === 'pending'),
    decided: list.rows.filter((row) => row.status !== 'pending'),
  };
}

/** "Ashenveil accepted", "... declined", "... withdrew". */
export function decisionTitle(app: OfficerApplication): string {
  const name = app.character.name;
  if (app.status === 'accepted') return copy.accepted(name);
  if (app.status === 'declined') return copy.declined(name);
  return copy.withdrawn(name);
}

/** What the bot did, as words: the role (accepts only) and the message, each only when there is one. */
export function discordLines(
  app: Pick<OfficerApplication, 'status' | 'role_outcome' | 'dm_outcome'>,
): string[] {
  const lines: string[] = [];
  if (app.status === 'accepted' && app.role_outcome !== null) {
    lines.push(copy.role[app.role_outcome] ?? copy.role.failed);
  }
  if (app.status !== 'withdrawn' && app.dm_outcome !== null) {
    lines.push(copy.dm[app.dm_outcome] ?? copy.dm.failed);
  }
  return lines;
}

/** The Discord outcomes that went as asked: the record names only the ones an officer must act on. */
const QUIET_OUTCOMES: ReadonlySet<string> = new Set([copy.role.granted, copy.dm.sent, copy.dm.not_opted_in]);

/** "3 yes, 0 no of 3 officers · by Kraggor": the decision record's sub line, and a Discord outcome only
 *  when it needs an officer (a role not granted, a message that did not go out). */
export function decisionSub(app: OfficerApplication): string {
  const parts: string[] = [];
  if (app.status !== 'withdrawn') parts.push(copy.votes(app.votes.yes, app.votes.no, app.votes.voters));
  if (app.decided_by !== null && app.status !== 'withdrawn') parts.push(copy.by(app.decided_by.name));
  return [...parts, ...discordLines(app).filter((line) => !QUIET_OUTCOMES.has(line))].join(SEP);
}

/** A decision's answer folded into its row: the outcome words the API stores on the row. */
export function appliedDecision(decision: ApplicationDecision): OfficerApplication {
  const { application, discord_role: role, discord_dm: dm } = decision;
  return {
    ...application,
    role_outcome: role.done ? 'granted' : role.reason,
    dm_outcome: dm.done ? 'sent' : dm.reason,
  };
}

/** The list with one row replaced (a vote or a decision), never mutated. */
export function withRow(list: OfficerApplications, row: OfficerApplication): OfficerApplications {
  const rows = list.rows.map((existing) => (existing.id === row.id ? row : existing));
  return { ...list, rows, pending: rows.filter((r) => r.status === 'pending').length };
}

/** The officer's edit form, one string per field, as the card stands. */
export interface CardDraft {
  open: boolean;
  pitch: string;
  nights: string;
  wanted: RecruitWantedInput[];
  roleId: string;
  /** '' for none chosen. */
  playStyle: PlayStyle | '';
  loot: LootRule | '';
  language: string;
  /** The raid days (0 = Sunday) and the one start and end time they share, in the raid zone. */
  raidDays: number[];
  start: string;
  end: string;
}

/** The raid hours a new schedule starts from. */
export const DEFAULT_RAID_HOURS = { start: '20:00', end: '23:00' } as const;

export function draftOf(
  card: Pick<RecruitCard, 'open' | 'pitch' | 'wanted' | 'play_style' | 'loot' | 'language' | 'schedule'> & {
    raid_nights: { text: string | null };
  },
  roleId: string | null,
): CardDraft {
  const schedule = card.schedule ?? [];
  return {
    open: card.open,
    pitch: card.pitch,
    nights: card.raid_nights.text ?? '',
    wanted: card.wanted.map((line) => ({ class: line.class, spec: line.spec, note: line.note })),
    roleId: roleId ?? '',
    playStyle: card.play_style ?? '',
    loot: card.loot ?? '',
    language: card.language ?? 'en',
    raidDays: [...new Set(schedule.map((slot) => slot.day))].sort((a, b) => a - b),
    start: schedule[0]?.start ?? DEFAULT_RAID_HOURS.start,
    end: schedule[0]?.end ?? DEFAULT_RAID_HOURS.end,
  };
}

/** The weekly schedule the draft's day chips and hours make. */
export function scheduleOf(draft: Pick<CardDraft, 'raidDays' | 'start' | 'end'>): RecruitSlot[] {
  return draft.raidDays.map((day) => ({ day, start: draft.start, end: draft.end }));
}

const ROLE_ID = /^[0-9]{17,20}$/;

/** A role id is 17 to 20 digits, or empty to clear it. */
export function roleIdError(value: string): string {
  const trimmed = value.trim();
  return trimmed === '' || ROLE_ID.test(trimmed) ? '' : copy.card.roleInvalid;
}

/** The PATCH body: the whole draft, trimmed; an empty role id clears the role. */
export function patchOf(draft: CardDraft): RecruitPatch {
  return {
    open: draft.open,
    pitch: draft.pitch.trim(),
    raid_nights: draft.nights.trim(),
    wanted: draft.wanted.map((line) => ({ class: line.class, spec: line.spec, note: line.note.trim() })),
    discord_role_id: draft.roleId.trim(),
    play_style: draft.playStyle,
    loot: draft.loot,
    language: draft.language,
    schedule: scheduleOf(draft),
  };
}

export const WANTED_MAX = 12;
export const PITCH_MAX = 500;
export const NIGHTS_MAX = 120;
export const WANTED_NOTE_MAX = 80;

/** The nine classes in the client's order, for the wanted line's class picker. */
export const CLASS_ORDER = CLASS_SLUGS;

export function classOptions(): { value: string; label: string }[] {
  return CLASS_ORDER.map((slug) => ({ value: slug, label: classDisplayName(slug) }));
}

/** "Any spec" then the class's specs, keyed as the API wants them ("paladin-holy"). */
export function specOptions(classSlug: string): { value: string; label: string }[] {
  return [
    { value: '', label: copy.card.anySpec },
    ...SPECS.filter((spec) => spec.class_slug === classSlug).map((spec) => ({
      value: spec.spec,
      label: spec.name,
    })),
  ];
}

/** "Holy Paladin" or "Paladin": a wanted line's name for its Remove button. */
export function wantedLabel(line: RecruitWantedInput): string {
  const spec = line.spec === null ? undefined : SPECS.find((s) => s.spec === line.spec);
  const className = classDisplayName(line.class);
  return spec === undefined ? className : spec.full_name;
}
