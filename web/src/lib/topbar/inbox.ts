// web/src/lib/topbar/inbox.ts
// The Messages panel's rows (spec 2026-12-07-top-bar.md 5.2), pure: one row per conversation,
// newest first. An officer sees the applicant (ringed crest, name in class colour, "{Spec} {Class}
// {level} · {ilvl} item level", the role only when the spec is unknown, the guild's name only for
// an officer of two or more
// guilds); an applicant sees the guild; an invite to apply reads "{Guild} invited you to apply".
// The last message is one line, "You: " when the viewer wrote it.
import classes from '../../data/classes.json';
import type { InboxCharacter, InboxThread, ThreadStatus } from './api-types';
import { topbarCopy } from './copy';

const SEP = ' · ';
const ROLE_WORDS: Readonly<Record<string, string>> = {
  tank: 'Tank',
  healer: 'Healer',
  melee: 'Melee',
  ranged: 'Ranged',
};
const classBySlug = new Map(classes.map((entry) => [entry.slug, entry.name]));

/** A class's display name from its slug or name; the input when unknown. */
export function className(value: string | null): string {
  if (value === null) return '';
  return classBySlug.get(value.toLowerCase()) ?? value;
}

/** "holy" or "Holy" reads "Holy"; a two-word spec keeps its words. */
function specName(value: string | null): string {
  if (value === null || value === '') return '';
  return value.replace(/(^|[\s-])\w/g, (head) => head.toUpperCase()).replace(/-/g, ' ');
}

/** The spec as players name it: the API's spec_name, else the spec key made readable. */
function specOf(c: InboxCharacter): string {
  return c.spec_name ?? specName(c.spec);
}

export type StatusTone = 'muted' | 'gain';

export interface InboxRowView {
  /** The thread's own id (`application-12`), the read mark's. */
  thread: string;
  href: string;
  /** Ringed class crest (officer view) or the guild's mark (applicant view, invite). */
  lead:
    | { kind: 'class'; cls: string | null }
    | { kind: 'guild'; crestUrl: string | null; faction: 'alliance' | 'horde' | null };
  /** The name in class colour, or the guild's name in Marcellus. */
  title: string;
  titleClass: string | null;
  detail: string;
  preview: string;
  status: { word: string; tone: StatusTone } | null;
  unread: number;
}

const STATUS_WORDS: Readonly<Record<ThreadStatus, { word: string; tone: StatusTone }>> = {
  pending: { word: 'Pending', tone: 'muted' },
  accepted: { word: 'Accepted', tone: 'gain' },
  declined: { word: 'Declined', tone: 'muted' },
  withdrawn: { word: 'Withdrawn', tone: 'muted' },
};

function characterLine(thread: InboxThread, showGuild: boolean): string {
  const c = thread.character;
  if (c === null) return '';
  const spec = specOf(c);
  const who = [spec, className(c.class), c.level === null ? '' : String(c.level)]
    .filter((part) => part !== '')
    .join(' ');
  return [
    who,
    // The spec names the role ("Restoration Druid" heals); the role word stands in only without it.
    spec !== '' || c.group === null ? '' : (ROLE_WORDS[c.group] ?? ''),
    c.item_level === null ? '' : `${c.item_level} item level`,
    showGuild ? thread.guild.name : '',
  ]
    .filter((part) => part !== '')
    .join(SEP);
}

function previewOf(thread: InboxThread): string {
  const last = thread.last_message;
  if (last === null) return '';
  return `${last.own ? topbarCopy.you : ''}${last.body}`;
}

/** One thread's row. `guildCount` is how many guilds the viewer is an officer of. */
export function inboxRow(thread: InboxThread, guildCount: number): InboxRowView {
  const base = {
    thread: thread.thread,
    href: thread.web_link,
    preview: previewOf(thread),
    status: thread.status === null ? null : STATUS_WORDS[thread.status],
    unread: thread.unread,
  };
  const guildLead = {
    kind: 'guild',
    crestUrl: thread.guild.crest_url,
    faction: thread.guild.faction,
  } as const;
  if (thread.kind === 'invite')
    return {
      ...base,
      lead: guildLead,
      title: `${thread.guild.name} invited you to apply`,
      titleClass: null,
      detail: '',
    };
  if (thread.side === 'applicant') {
    const c = thread.character;
    const yours = c === null ? '' : [specOf(c) || className(c.class), c.level ?? ''].join(' ').trim();
    return {
      ...base,
      lead: guildLead,
      title: thread.guild.name,
      titleClass: null,
      detail: ['Your application', yours].filter((part) => part !== '').join(SEP),
    };
  }
  return {
    ...base,
    lead: { kind: 'class', cls: thread.character?.class ?? null },
    title: thread.character?.name ?? thread.guild.name,
    titleClass: thread.character?.class ?? null,
    detail: characterLine(thread, guildCount > 1),
  };
}

/** The threads newest first. */
export function inboxRows(threads: readonly InboxThread[], guildCount: number): readonly InboxRowView[] {
  return [...threads]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map((thread) => inboxRow(thread, guildCount));
}
