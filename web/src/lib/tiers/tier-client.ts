// web/src/lib/tiers/tier-client.ts
// The tier list page's browser behaviour: the faction choice (the ControlBar writes the URL and
// announces it; this shows that faction's list and keeps it on the role links) and the signed-in
// spec card (the SpecHero: the visitor's spec, where it stands and its row marked, or the list
// that has it). The lists are static HTML; nothing here is needed to read them.
import type { Faction } from '../bis/types';
import { onCurrentCharacterChange } from '../current-character-events';
import { afterLoad, hasSessionHint } from '../page-load';
import { CONTROL_BAR_EVENT, type ControlBarChange } from '../ui/control-bar';
import {
  ALL_CLASSES,
  classFilter,
  hrefWithFaction,
  parseClassFilter,
  rowsCsv,
  type ClassFilter,
  type TierCsvRow,
} from './tier-controls';
import { createCopyFeedback, type CopyFeedbackState } from '../ui/copy-feedback';
import { uiCopy } from '../ui/copy';
import type { BisRole } from '../bis/types';
import type { TierSpecView } from './tier-callout';
import { fillHero, showHeroMessage } from './hero-fill';
import type { HeroView } from './hero-view';
import type { TierMe } from './tier-me';
import { tiersCopy } from './tier-copy';

interface ClientConfig {
  role: BisRole;
  views: Record<Faction, Record<string, TierSpecView>>;
  heroes: Record<Faction, Record<string, HeroView>>;
  factionParam: string;
  factionAttribute: string;
  classParam: string;
  /** The CSV's figure head ("DPS", "HPS", "Taken / s"). */
  csvUnit: string;
  csv: Record<Faction, TierCsvRow[]>;
}

/** The card's own buttons beside the hero's (TierSpecCard.astro); each state shows some of them. */
const BUTTONS = ['other', 'choose', 'retry'] as const;
type CardButton = (typeof BUTTONS)[number];

function readConfig(): ClientConfig | null {
  const node = document.getElementById('tier-client-config');
  return node?.textContent ? (JSON.parse(node.textContent) as ClientConfig) : null;
}

function currentFaction(config: ClientConfig): Faction {
  return document.documentElement.getAttribute(config.factionAttribute) === 'horde' ? 'horde' : 'alliance';
}

function checkedFaction(config: ClientConfig): Faction | null {
  const value = document.querySelector<HTMLElement>(
    `[data-param="${config.factionParam}"] [role="radio"][aria-checked="true"]`,
  )?.dataset.value;
  return value === 'horde' || value === 'alliance' ? value : null;
}

/** Marks the visitor's own row: aria-current and its visually hidden "You" (ui/RankRow.svelte). */
function markRows(key: string | undefined): void {
  for (const row of document.querySelectorAll<HTMLElement>('[data-rank-key]')) {
    const own = key !== undefined && row.dataset.rankKey === key;
    if (own) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
    const you = row.querySelector<HTMLElement>('[data-rr-you]');
    if (you !== null) you.hidden = !own;
  }
}

function applyFaction(config: ClientConfig, faction: Faction): void {
  if (faction === 'horde') document.documentElement.setAttribute(config.factionAttribute, 'horde');
  else document.documentElement.removeAttribute(config.factionAttribute);
  for (const radio of document.querySelectorAll<HTMLAnchorElement>('[data-param="role"] [role="radio"]')) {
    const path = radio.getAttribute('href')?.split('?')[0];
    if (path !== undefined) radio.setAttribute('href', hrefWithFaction(path, faction));
  }
}

function cardButton(slot: HTMLElement, name: CardButton): HTMLElement {
  const found = slot.querySelector<HTMLElement>(`[data-field="${name}"]`);
  if (found === null) throw new Error(`tier spec card: the template has no ${name}`);
  return found;
}

function showButtons(slot: HTMLElement, shown: readonly CardButton[]): void {
  for (const name of BUTTONS) cardButton(slot, name).hidden = !shown.includes(name);
}

function showSpec(slot: HTMLElement, view: TierSpecView, hero: HeroView, config: ClientConfig): void {
  if (view.role === config.role) {
    fillHero(slot, hero, { bis: view.bisHref, guide: view.guideHref });
    showButtons(slot, []);
    return;
  }
  // Not on this list: no figures from another role's list here, only where it stands there and
  // that list one tab away.
  showHeroMessage(slot, view.fullName, view.title);
  const other = cardButton(slot, 'other');
  other.textContent = `${tiersCopy.card.otherRole(view.role)} ›`;
  other.setAttribute('href', hrefWithFaction(view.rolePath, currentFaction(config)));
  showButtons(slot, ['other']);
}

function showMessage(slot: HTMLElement, me: TierMe): void {
  const { card } = tiersCopy;
  if (me.kind === 'error') {
    showHeroMessage(slot, card.heading, card.error);
    showButtons(slot, ['retry']);
    return;
  }
  showHeroMessage(slot, card.heading, me.kind === 'unknown' ? card.unknown(me.name) : card.none);
  showButtons(slot, ['choose']);
}

/** Paints the spec card for one read of the account, and marks the visitor's row. */
export function renderAnswer(config: ClientConfig, me: TierMe): void {
  const slot = document.getElementById('tier-answer');
  if (slot === null) return;
  const faction = currentFaction(config);
  const key = me.kind === 'spec' ? me.key : undefined;
  const view = key === undefined ? undefined : config.views[faction][key];
  const hero = key === undefined ? undefined : config.heroes[faction][key];
  markRows(view?.role === config.role ? key : undefined);
  if (view !== undefined && hero !== undefined) showSpec(slot, view, hero, config);
  else showMessage(slot, me);
}

function openCharacterSelector(): void {
  const trigger = [...document.querySelectorAll<HTMLElement>('[data-testid="character-selector"]')].find(
    (node) => node.offsetParent !== null,
  );
  trigger?.click();
}

function classOfKey(key: string | undefined): string | undefined {
  return key?.split('/')[0];
}

/** Shows one class's rows on both factions' lists (or every row), hides a letter left empty,
 *  and says how many specs show; an empty filter says so in the spec's words. */
export function applyClassFilter(config: ClientConfig, cls: ClassFilter): void {
  for (const panel of document.querySelectorAll<HTMLElement>('[data-testid^="tier-faction-panel-"]')) {
    const rows = [...panel.querySelectorAll<HTMLElement>('[data-rank-key]')];
    let shown = 0;
    for (const row of rows) {
      const on = cls === ALL_CLASSES || classOfKey(row.dataset.rankKey) === cls;
      row.style.display = on ? '' : 'none';
      if (on) shown += 1;
    }
    for (const group of panel.querySelectorAll<HTMLElement>('[data-testid="tier-group"]')) {
      const any = [...group.querySelectorAll<HTMLElement>('[data-rank-key]')].some(
        (r) => r.style.display !== 'none',
      );
      group.style.display = any ? '' : 'none';
    }
    const count = panel.querySelector<HTMLElement>('[data-tier-count]');
    if (count !== null) count.textContent = tiersCopy.specCount(config.role, shown, rows.length);
    const empty = panel.querySelector<HTMLElement>('[data-tier-filter-empty]');
    if (empty !== null) empty.hidden = shown > 0;
  }
}

/** Copy CSV: the shown faction's rows under the class filter, with "Copied" for about 2 s. */
function wireCsv(config: ClientConfig, currentClass: () => ClassFilter): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-tier-csv]')) {
    const faction: Faction = button.dataset.tierCsv === 'horde' ? 'horde' : 'alliance';
    const label = button.querySelector<HTMLElement>('[data-tier-csv-label]');
    const idle = label?.textContent ?? tiersCopy.copyCsv;
    const words: Record<CopyFeedbackState, string> = {
      idle,
      copied: uiCopy.copied,
      failed: uiCopy.copyFailed,
    };
    const feedback = createCopyFeedback((state) => {
      if (label !== null) label.textContent = words[state];
    });
    button.addEventListener('click', () => {
      void feedback.copy(rowsCsv(classFilter(config.csv[faction], currentClass()), config.csvUnit));
    });
  }
}

export function mountTierPage(): void {
  const config = readConfig();
  if (config === null) return;
  let me: TierMe = { kind: 'none' };
  let answered = false;
  let cls = parseClassFilter(window.location.search);
  applyClassFilter(config, cls);
  const classSelect = document.querySelector<HTMLSelectElement>(`[data-param="${config.classParam}"] select`);
  if (classSelect !== null) classSelect.value = cls;
  wireCsv(config, () => cls);
  // The bar may have booted first and taken a choice already: its checked radio is the truth.
  applyFaction(config, checkedFaction(config) ?? currentFaction(config));
  document.addEventListener(CONTROL_BAR_EVENT, (event) => {
    const change = (event as CustomEvent<ControlBarChange>).detail;
    if (change.param === config.classParam) {
      cls = parseClassFilter(`?${config.classParam}=${change.value}`);
      applyClassFilter(config, cls);
      return;
    }
    if (change.param !== config.factionParam) return;
    applyFaction(config, change.value === 'horde' ? 'horde' : 'alliance');
    if (answered) renderAnswer(config, me);
  });
  if (!hasSessionHint()) return;
  // The panel follows the header selector: asked once after load, and again on every pointer
  // change. Only the newest question may paint, so a slow older answer never wins.
  let latest = 0;
  const answer = async (): Promise<void> => {
    const asked = ++latest;
    const { findTierMe } = await import('./tier-me');
    const found = await findTierMe();
    if (asked !== latest) return;
    me = found;
    answered = true;
    renderAnswer(config, me);
  };
  document.querySelector('[data-field="choose"]')?.addEventListener('click', openCharacterSelector);
  document.querySelector('[data-field="retry"]')?.addEventListener('click', () => void answer());
  afterLoad(() => {
    void answer();
    onCurrentCharacterChange(() => void answer());
  });
}
