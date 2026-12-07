// web/src/lib/character-typeahead-dom.ts
// Typeahead on the character lookup boxes (design/specs/2026-10-15-character-typeahead.md): the
// home page's full box and the header's compact one. The name input is a combobox over a
// listbox of real links; the form's own submit is untouched, so Enter with nothing highlighted,
// or a failed read, behaves exactly as it did before. Plain DOM, no island: the listeners cost
// nothing until a key is pressed, and the read code is imported on the first query only.
import type { CharacterSearch, CharacterSuggestion } from './character-search-api';
import { characterHref, rulesetLabel } from './characters';
import classes from '../data/classes.json';
import { paintCrest } from './class-crest';
import { homeCharacterSearchCopy as copy } from './home-landing-copy';
import { classColor } from './ui/primitives';
import type { GuildSearchHit } from './topbar/api-types';
import { guildMarkSrc } from './guild/mark';
import { supportBadgeSrc } from './support';
import { topbarCopy } from './topbar/copy';
import { LOOKUP_NAME_PARAM } from './character-search';

/** The pause after the last keystroke before the endpoint is asked. */
export const DEBOUNCE_MS = 150;
/** The endpoint answers nothing under this many characters. */
export const MIN_QUERY_LENGTH = 2;
/** Rows asked for, and the most the list shows. */
export const SUGGESTION_LIMIT = 8;

/** Rows per group in the top bar's two-group list (spec 2026-12-07-top-bar.md 4.2). */
export const GROUP_LIMIT = 5;

export type GuildSearch = (text: string, signal: AbortSignal) => Promise<GuildSearchHit[]>;

export interface TypeaheadDeps {
  search: CharacterSearch;
  /** The top bar's Guilds group (a form marked `data-typeahead-guilds`). */
  searchGuilds: GuildSearch;
  /** Opens a row's page from the keyboard (a click is the link itself). */
  navigate: (href: string) => void;
}

const defaultDeps: TypeaheadDeps = {
  // Imported on the first query, so the read code and its transport stay off every page load.
  search: async (text, options) => (await import('./character-search-api')).searchCharacters(text, options),
  searchGuilds: async (text, signal) => (await import('./topbar/api')).searchGuildHits(text, signal),
  navigate: (href) => window.location.assign(href),
};

const classBySlug = new Map(classes.map((entry) => [entry.slug, entry]));

/** The class a suggestion names (`Mage`, or its slug), or undefined for null and the unknown. */
function classOf(row: CharacterSuggestion): (typeof classes)[number] | undefined {
  return row.class === null ? undefined : classBySlug.get(row.class.toLowerCase());
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The typeahead row's crest size (typeahead.css `.typeahead-crest`). */
const TYPEAHEAD_CREST_PX = 28;

function crestFor(klass: (typeof classes)[number] | undefined): HTMLElement {
  const crest = element('img', 'typeahead-crest');
  crest.alt = '';
  crest.width = TYPEAHEAD_CREST_PX;
  crest.height = TYPEAHEAD_CREST_PX;
  paintCrest(crest, klass?.slug, TYPEAHEAD_CREST_PX);
  return crest;
}

/** "{Spec} {Class} · {Level}", with whatever of it is known; the class by its name, never the slug. */
function detailText(row: CharacterSuggestion): string {
  const className = classOf(row)?.name ?? row.class;
  const kind = [row.spec, className].filter((part): part is string => part !== null).join(' ');
  return [kind, row.level === null ? '' : String(row.level)].filter((part) => part !== '').join(' · ');
}

function renderRow(row: CharacterSuggestion, id: string): HTMLLIElement {
  const klass = classOf(row);
  const item = element('li', 'typeahead-item');
  item.setAttribute('role', 'presentation');
  const link = element(
    'a',
    klass === undefined ? 'typeahead-row typeahead-row-plain ui-overlay-row' : 'typeahead-row ui-overlay-row',
  );
  link.id = id;
  link.href = characterHref(row.region, row.ruleset, row.name);
  link.tabIndex = -1;
  link.setAttribute('role', 'option');
  link.setAttribute('aria-selected', 'false');
  if (klass !== undefined) link.style.setProperty('--c', classColor(klass.slug));
  const text = element('span', 'typeahead-text');
  text.append(element('span', 'typeahead-name', row.name));
  const meta = element('span', 'typeahead-meta');
  const detail = detailText(row);
  if (detail !== '') meta.append(element('span', 'typeahead-detail', detail));
  meta.append(element('span', 'typeahead-realm', `${row.region.toUpperCase()} ${rulesetLabel(row.ruleset)}`));
  text.append(meta);
  link.append(crestFor(klass), text);
  item.append(link);
  return item;
}

const FACTION_WORDS: Readonly<Record<string, string>> = { alliance: 'Alliance', horde: 'Horde' };
/** The guild row's mark and badge sizes. */
const GUILD_MARK_PX = 32;
const GUILD_BADGE_PX = 24;

/** "Horde · US Normal · 41 members", with whatever of it is known. */
export function guildDetail(hit: GuildSearchHit): string {
  return [
    hit.faction === null ? '' : FACTION_WORDS[hit.faction],
    hit.region === '' ? '' : `${hit.region.toUpperCase()} ${rulesetLabel(hit.ruleset)}`,
    hit.members === null ? '' : `${hit.members} member${hit.members === 1 ? '' : 's'}`,
  ]
    .filter((part) => part !== '')
    .join(' · ');
}

function renderGuild(hit: GuildSearchHit, id: string): HTMLLIElement {
  const item = element('li', 'typeahead-item');
  item.setAttribute('role', 'presentation');
  const link = element('a', 'typeahead-row typeahead-guild ui-overlay-row');
  link.id = id;
  link.href = hit.path;
  link.tabIndex = -1;
  link.setAttribute('role', 'option');
  link.setAttribute('aria-selected', 'false');
  const src = guildMarkSrc(hit);
  const mark = element(
    src === null ? 'span' : 'img',
    src === null ? 'crest crest-none typeahead-crest' : 'crest typeahead-crest',
  );
  if (mark instanceof HTMLImageElement && src !== null) {
    mark.src = src;
    mark.alt = '';
    mark.width = GUILD_MARK_PX;
    mark.height = GUILD_MARK_PX;
  }
  if (hit.faction !== null) mark.style.setProperty('--c', `var(--color-${hit.faction})`);
  const text = element('span', 'typeahead-text');
  text.append(element('span', 'typeahead-gname', hit.name));
  text.append(element('span', 'typeahead-meta', guildDetail(hit)));
  link.append(mark, text);
  const badge = supportBadgeSrc(hit.support_level, GUILD_BADGE_PX);
  if (badge !== null) {
    const img = element('img', 'typeahead-badge');
    img.src = badge;
    img.alt = `Level ${hit.support_level}`;
    img.width = GUILD_BADGE_PX;
    img.height = GUILD_BADGE_PX;
    link.append(img);
  }
  item.append(link);
  return item;
}

function renderLabel(text: string): HTMLLIElement {
  const item = element('li', 'typeahead-label', text);
  item.setAttribute('role', 'presentation');
  return item;
}

/** The two-group list's foot: the full lookup for the typed name. */
function renderAll(typed: string, id: string): HTMLLIElement {
  const item = element('li', 'typeahead-item');
  item.setAttribute('role', 'presentation');
  const link = element('a', 'typeahead-row typeahead-all ui-overlay-row', topbarCopy.allResults(typed));
  link.id = id;
  link.href = `/characters?${new URLSearchParams({ [LOOKUP_NAME_PARAM]: typed }).toString()}`;
  link.tabIndex = -1;
  link.setAttribute('role', 'option');
  link.setAttribute('aria-selected', 'false');
  item.append(link);
  return item;
}

/** The top bar's list: Characters, then Guilds (an empty group is absent), then the foot. */
export function groupedItems(
  listId: string,
  typed: string,
  characters: readonly CharacterSuggestion[],
  guilds: readonly GuildSearchHit[],
): HTMLLIElement[] {
  let at = 0;
  const next = (): string => `${listId}-option-${at++}`;
  const items: HTMLLIElement[] = [];
  const shownCharacters = characters.slice(0, GROUP_LIMIT);
  const shownGuilds = guilds.slice(0, GROUP_LIMIT);
  if (shownCharacters.length > 0) {
    items.push(renderLabel(topbarCopy.charactersGroup));
    for (const row of shownCharacters) items.push(renderRow(row, next()));
  }
  if (shownGuilds.length > 0) {
    items.push(renderLabel(topbarCopy.guildsGroup));
    for (const hit of shownGuilds) items.push(renderGuild(hit, next()));
  }
  if (items.length === 0) items.push(renderEmpty(typed));
  items.push(renderAll(typed, next()));
  return items;
}

function renderEmpty(typed: string): HTMLLIElement {
  const item = element('li', 'typeahead-empty', copy.typeaheadEmpty(typed));
  item.setAttribute('role', 'option');
  item.setAttribute('aria-disabled', 'true');
  return item;
}

/** Wires the suggestion list of one `form[data-character-search]` that has a `[data-typeahead]`. */
export function wireTypeahead(form: HTMLFormElement, deps: TypeaheadDeps = defaultDeps): void {
  const input = form.querySelector<HTMLInputElement>('input[name="name"]');
  const list = form.querySelector<HTMLUListElement>('[data-typeahead] [role="listbox"]');
  if (input === null || list === null || form.dataset.typeaheadWired === '1') return;
  form.dataset.typeaheadWired = '1';
  const grouped = form.dataset.typeaheadGuilds === '1';
  list.setAttribute('aria-label', grouped ? topbarCopy.searchLabel : copy.typeaheadLabel);
  let rows: CharacterSuggestion[] = [];
  let highlighted = -1;
  let pause: ReturnType<typeof setTimeout> | undefined;
  let inFlight: AbortController | undefined;

  const links = (): HTMLAnchorElement[] => Array.from(list.querySelectorAll('a[role="option"]'));

  const highlight = (index: number): void => {
    highlighted = index;
    links().forEach((link, at) => link.setAttribute('aria-selected', String(at === index)));
    if (index < 0) input.removeAttribute('aria-activedescendant');
    else input.setAttribute('aria-activedescendant', links()[index].id);
    links()[index]?.scrollIntoView?.({ block: 'nearest' });
  };

  const setOpen = (open: boolean): void => {
    list.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
    if (!open) highlight(-1);
  };

  const cancelPending = (): void => {
    clearTimeout(pause);
    inFlight?.abort();
    inFlight = undefined;
  };

  const clear = (): void => {
    cancelPending();
    rows = [];
    list.replaceChildren();
    setOpen(false);
  };

  const show = (
    typed: string,
    found: CharacterSuggestion[],
    guilds: readonly GuildSearchHit[] = [],
  ): void => {
    rows = found.slice(0, SUGGESTION_LIMIT);
    if (grouped) {
      list.replaceChildren(...groupedItems(list.id, typed, found, guilds));
      setOpen(true);
      return;
    }
    list.replaceChildren(
      ...(rows.length === 0
        ? [renderEmpty(typed)]
        : rows.map((row, at) => renderRow(row, `${list.id}-option-${at}`))),
    );
    setOpen(true);
  };

  const ask = async (typed: string): Promise<void> => {
    const controller = new AbortController();
    inFlight = controller;
    try {
      const [found, guilds] = await Promise.all([
        deps.search(typed, { limit: SUGGESTION_LIMIT, signal: controller.signal }),
        // A failed guild read leaves the Guilds group out, never the characters.
        grouped ? deps.searchGuilds(typed, controller.signal).catch(() => []) : Promise.resolve([]),
      ]);
      // A late answer never reopens a list the player has already left.
      if (!controller.signal.aborted && document.activeElement === input) show(typed, found, guilds);
    } catch {
      if (!controller.signal.aborted) clear();
    }
  };

  const schedule = (): void => {
    cancelPending();
    const typed = input.value.trim();
    if (typed.length < MIN_QUERY_LENGTH) {
      clear();
      return;
    }
    pause = setTimeout(() => void ask(typed), DEBOUNCE_MS);
  };

  const step = (direction: 1 | -1): void => {
    const count = links().length;
    if (count === 0) return;
    if (list.hidden) setOpen(true);
    const from = highlighted < 0 ? (direction === 1 ? -1 : 0) : highlighted;
    highlight((from + direction + count) % count);
  };

  input.addEventListener('input', schedule);
  form.addEventListener('submit', clear);
  input.addEventListener('blur', () => setOpen(false));
  list.addEventListener('mousedown', (event) => event.preventDefault());
  list.addEventListener('mouseover', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[role="option"]');
    if (link !== null) highlight(links().indexOf(link));
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      step(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && highlighted >= 0) {
      event.preventDefault();
      deps.navigate(links()[highlighted].getAttribute('href') ?? '');
    } else if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  });
}
