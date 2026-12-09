// web/src/lib/home/home-hero.ts
// Home's signed-in spec card and tier excerpt in the browser (book spec 4.1): the page renders
// the SpecHero and the excerpt's rows at build time, and once the account answers this paints the
// character's spec into the card (the spec's own crest, lib/spec-crest.ts) and shows the
// character's faction; lib/ui/rank-mark.ts marks its row on the excerpt. The card's text is the tier list's own HeroView.
import type { Faction } from '../faction-mark';
import { defaultFaction } from '../ui/faction';
import { specCrestSrc } from '../spec-crest';
import { isClassSlug } from '../ui/primitives';
import { fillHero } from '../tiers/hero-fill';
import type { HeroLinks } from '../tiers/hero-fill';
import type { HeroView } from '../tiers/hero-view';
import { HOME_FACTION_ATTR } from './home-layout';

/** What the page embeds for the card: one view per spec and faction, and each spec's links. */
export interface HomeHeroConfig {
  heroes: Record<Faction, Record<string, HeroView>>;
  links: Record<string, HeroLinks>;
}

export const HOME_HERO_CONFIG_ID = 'home-hero-config';
export const HOME_HERO_ID = 'home-hero';

export function readHomeHeroConfig(doc: Document = document): HomeHeroConfig | null {
  const text = doc.getElementById(HOME_HERO_CONFIG_ID)?.textContent;
  return text ? (JSON.parse(text) as HomeHeroConfig) : null;
}

/** The character's faction: the account's word for it, else its race's, else Alliance. */
export function characterFaction(character: { faction?: string | null; race?: string | null }): Faction {
  if (character.faction === 'horde' || character.faction === 'alliance') return character.faction;
  return defaultFaction(character);
}

/** Shows the faction's excerpt and week (global.css reads the attribute). */
export function showFaction(faction: Faction, root: HTMLElement = document.documentElement): void {
  if (faction === 'horde') root.setAttribute(HOME_FACTION_ATTR, 'horde');
  else root.removeAttribute(HOME_FACTION_ATTR);
}

/** The spec's own crest in the card, never its class's (book plan D1). */
function paintSpecCrest(root: ParentNode, key: string): void {
  const [cls, spec] = key.split('/');
  if (cls === undefined || spec === undefined || !isClassSlug(cls)) return;
  for (const img of root.querySelectorAll<HTMLImageElement>(
    '[data-hero-field="crest"] img, img[data-hero-field="crest"]',
  )) {
    img.src = specCrestSrc(cls, spec);
  }
}

/** The card's figure for the spec ("1,053.1"), or null when the page carries no view for it. */
export function heroFigure(config: HomeHeroConfig, key: string | undefined, faction: Faction): string | null {
  return key === undefined ? null : (config.heroes[faction][key]?.value ?? null);
}

/** Paints the spec into the card; false when the page carries no view for it. */
export function paintHomeHero(
  root: HTMLElement,
  config: HomeHeroConfig,
  key: string,
  faction: Faction,
): boolean {
  const view = config.heroes[faction][key];
  const links = config.links[key];
  if (view === undefined || links === undefined) return false;
  fillHero(root, view, links);
  paintSpecCrest(root, key);
  return true;
}
