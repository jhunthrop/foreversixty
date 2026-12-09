// web/src/lib/tiers/hero-fill.ts
// Fills a server-rendered SpecHero and SpecHeroLine (components/tiers) from a HeroView after
// load, the way the tier page answers for the signed-in spec: every part carries a
// `data-hero-field`, so one call paints the card and its phone line alike. The text is
// lib/tiers/hero-view.ts's; this only places it.
import { paintCrest } from '../class-crest';
import type { HeroNeighbour, HeroView } from './hero-view';

/** What a hero shows: its spec, a one-line message (no character, an error), or its skeleton. */
export type HeroState = 'spec' | 'message' | 'loading';

export interface HeroLinks {
  bis: string;
  guide: string;
}

const HERO_CREST_PX = 72;
const LEADER_CREST_PX = 20;
const NEIGHBOUR_CREST_PX = 20;

function each<T extends HTMLElement>(root: ParentNode, field: string, paint: (node: T) => void): void {
  for (const node of root.querySelectorAll<T>(`[data-hero-field="${field}"]`)) paint(node);
}

function setText(root: ParentNode, field: string, text: string): void {
  each(root, field, (node) => {
    node.textContent = text;
  });
}

/** A crest field is the `<img>` itself or a box holding it (Crest.astro). */
function crestImg(node: HTMLElement): HTMLImageElement | null {
  return node instanceof HTMLImageElement ? node : node.querySelector('img');
}

function paintCrestField(
  root: ParentNode,
  field: string,
  crest: { classSlug: string; specSlug: string },
  size: number,
): void {
  each(root, field, (node) => {
    const img = crestImg(node);
    if (img !== null) paintCrest(img, crest.classSlug, size, crest.specSlug);
  });
}

function classColour(classSlug: string): string {
  return `var(--color-class-${classSlug})`;
}

/** Marks every hero and hero line in `root` with its state (CSS shows the parts of each). */
export function setHeroState(root: ParentNode, state: HeroState): void {
  for (const node of root.querySelectorAll<HTMLElement>('[data-hero-state]')) node.dataset.heroState = state;
}

function paintNames(root: ParentNode, view: HeroView): void {
  each(root, 'name', (node) => {
    node.textContent = view.name;
    node.style.color = classColour(view.classSlug);
  });
  each(root, 'leader', (node) => {
    node.textContent = view.leaderName;
    node.style.color = classColour(view.leaderClass);
  });
  paintCrestField(root, 'crest', view, HERO_CREST_PX);
  paintCrestField(
    root,
    'leader-crest',
    { classSlug: view.leaderClass, specSlug: view.leaderSpec },
    LEADER_CREST_PX,
  );
}

/** The rows either side (SpecHero's `data-hero-nb` items): each filled, or hidden with none. */
function paintNeighbours(root: ParentNode, neighbours: readonly HeroNeighbour[]): void {
  for (const item of root.querySelectorAll<HTMLElement>('[data-hero-nb]')) {
    const found = neighbours.find((n) => n.place === item.dataset.heroNb);
    item.hidden = found === undefined;
    if (found === undefined) continue;
    setText(item, 'nb-rank', found.rank);
    setText(item, 'nb-value', found.value);
    setText(item, 'nb-delta', found.delta);
    each(item, 'nb-name', (node) => {
      node.textContent = found.name;
      node.style.color = classColour(found.classSlug);
    });
    paintCrestField(item, 'nb-crest', found, NEIGHBOUR_CREST_PX);
  }
}

function paintStanding(root: ParentNode, view: HeroView): void {
  each(root, 'plate', (node) => {
    node.hidden = view.tierLetter === null;
    node.dataset.tier = view.tierLetter ?? '';
    node.textContent = view.tierLetter ?? '';
  });
  setText(root, 'standing', view.standing);
  setText(root, 'unit', view.unit);
  setText(root, 'value', view.value);
  setText(root, 'phone', view.phoneLine);
  each(root, 'gap', (node) => {
    node.textContent = view.gapPct;
    node.title = view.gapDps;
  });
  setText(root, 'gap-dps', view.gapDps);
  each(root, 'boundary', (node) => {
    node.textContent = view.boundary ?? '';
    node.hidden = view.boundary === null;
  });
  for (const label of root.querySelectorAll<HTMLElement>('[data-hero-faction]')) {
    label.hidden = label.dataset.heroFaction !== view.faction;
  }
}

/** Paints one spec into every hero part in `root`. */
export function fillHero(root: ParentNode, view: HeroView, links: HeroLinks): void {
  paintNames(root, view);
  paintStanding(root, view);
  paintNeighbours(root, view.neighbours);
  each<HTMLAnchorElement>(root, 'bis', (link) => link.setAttribute('href', links.bis));
  each<HTMLAnchorElement>(root, 'guide', (link) => link.setAttribute('href', links.guide));
  setHeroState(root, 'spec');
}

/** A hero with no spec to show: its heading and one line (no character chosen, a failed read). */
export function showHeroMessage(root: ParentNode, heading: string, message: string): void {
  each(root, 'name', (node) => {
    node.textContent = heading;
    node.style.color = '';
  });
  setText(root, 'message', message);
  setHeroState(root, 'message');
}
