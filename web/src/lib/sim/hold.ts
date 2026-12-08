// web/src/lib/sim/hold.ts
// /sim while it restores the stored character (owner 2026-12-07: "a page loads, then it loads
// again with the user's context"). With a pointer and no load named in the URL, /sim no longer
// paints the signed-out landing and then swaps: the page shell and the island both draw the
// character's holding state (components/sim/SimHolding.svelte: its name, its crest, the head, the
// run line, and the Gear and Rotation panels with the empty paperdoll frame, all at their ready
// geometry), and the character fills it in place.
//
// The island draws the very markup the shell drew (`readShellHold`, taken before it mounts over the
// shell), so the holding state renders once and costs the island's bundle nothing.
//
// `holdsForPointer` is the island's rule (decideBootstrap: a pointer is restored only when the URL
// names no request, code or source). SIM_HOLD_SCRIPT is the shell's copy of it, inline before
// first paint since an inline script cannot import; hold.test.ts runs both over the same cases.
// For an armory pointer the script also starts the two fetches the restore waits on longest --
// the character's sim-input and its class's item file -- as preloads, so they run while the
// island's chunks load instead of after them. Nobody without a stored pointer gets either.
import { CURRENT_CHARACTER_STORAGE_KEY } from '../current-character-events';
import { CURRENT_CHARACTER_SOURCES, type CurrentCharacter } from '../current-character';
import { decideBootstrap } from './character-bootstrap';
import { simPageCopy } from './page-copy';
import { unsimulatedSpecLabels } from './spec-label';
import { SOURCES, parseSimState } from './url';

/** html[data-sim-hold]: the shell draws the holding state instead of the landing. */
export const HOLD_ATTRIBUTE = 'data-sim-hold';
/** The shell's holding state's wrapper (sim.astro). */
export const SHELL_HOLD_CLASS = 'sim-shell-hold';
/** The holding head's title (SimHolding.svelte), whose text the shell script sets to the name. */
export const HOLD_NAME_SELECTOR = '[data-testid="sim-hold"] h1';
/** html[data-sim-hold="unsimulated"]: the pointer's spec is one the simulator does not run, so the
 *  head holds that answer ("Not simulated yet") rather than the ready one. */
export const HOLD_UNSIMULATED = 'unsimulated';
/** Stands for the spec in the hold's prepared text (the answer's caption, the meta's sample line),
 *  replaced by the head script. */
export const HOLD_SPEC_TOKEN = '{spec}';
/** The elements whose text carries HOLD_SPEC_TOKEN. */
export const HOLD_FILL_SELECTOR =
  '[data-testid="sim-hold"] [data-hold-fill], [data-testid="sim-hold"] [data-testid="sim-error"]';
/** The meta lines' room in the hold: a typical line in the ready head's words, never shown, so the
 *  room wraps as the real lines will at every width (they say race, talents and item level, which
 *  only the character knows). */
export const HOLD_META_SAMPLE: readonly string[] = [
  simPageCopy.head.meta('Night Elf', HOLD_SPEC_TOKEN, 60, '31/20/0', '60.0'),
  simPageCopy.head.source(simPageCopy.head.sourceKind.armory ?? '', '30 Dec'),
];
/** The holding gear frame (SimHolding.svelte's GearDoll testid). */
export const HOLD_DOLL_TESTID = 'sim-hold-doll';
/** The frame's title bar and its phone strip, whose text the shell script sets to the spec. */
export const HOLD_DOLL_TITLE_SELECTOR = `[data-testid="${HOLD_DOLL_TESTID}"] h2, [data-testid="${HOLD_DOLL_TESTID}"] [role="heading"]`;

/** Whether /sim opens on the stored character: the URL loads nothing of its own. */
export function holdsForPointer(search: string, pointer: CurrentCharacter | null): boolean {
  const state = parseSimState(search);
  if (state.mode === 'compare') return false;
  const url = { code: state.code, source: state.source, ref: state.ref, hasRequest: state.req !== '' };
  return decideBootstrap(url, pointer).restored;
}

/** The shell's holding state as its head script filled it, for the island to draw in its place
 *  until the character is in; empty when the shell is not holding. */
export function readShellHold(target: ParentNode, root: Element = document.documentElement): string {
  if (!root.hasAttribute(HOLD_ATTRIBUTE)) return '';
  return target.querySelector(`.${SHELL_HOLD_CLASS}`)?.innerHTML ?? '';
}

/** The shell script tag's attributes: where the sim-input and the item files live. */
export function holdScriptAttributes(apiBase: string, build: string): Record<string, string> {
  return { 'data-api': apiBase, 'data-build': build, 'data-unsim': JSON.stringify(unsimulatedSpecLabels()) };
}

export const SIM_HOLD_SCRIPT = `(function(){try{var t=document.currentScript.dataset,p=JSON.parse(localStorage.getItem(${JSON.stringify(
  CURRENT_CHARACTER_STORAGE_KEY,
)})),s=new URLSearchParams(location.search),src=s.get('source');if(!p||typeof p.label!=='string'||typeof p.classSlug!=='string'||typeof p.ref!=='string'||${JSON.stringify(
  CURRENT_CHARACTER_SOURCES,
)}.indexOf(p.source)===-1)return;if(s.get('mode')==='compare'||s.get('req')||s.get('code')||(${JSON.stringify(
  SOURCES,
)}.indexOf(src)!==-1&&s.get('ref')))return;if(p.source==='armory'&&p.ref.split('/').length!==3)return;var n=p.label.split(' · ')[0].trim();if(n.toLowerCase()===p.classSlug.toLowerCase())n='';var k=p.classSlug.charAt(0).toUpperCase()+p.classSlug.slice(1),g=(p.label.split(' · ')[1]||'').trim()||k;if(n==='')n=k;document.documentElement.setAttribute('${HOLD_ATTRIBUTE}',JSON.parse(t.unsim).indexOf(g)!==-1?'${HOLD_UNSIMULATED}':'');var w=function(q,v){document.querySelectorAll(q).forEach(function(e){e.textContent=v})};w(${JSON.stringify(HOLD_NAME_SELECTOR)},n);w(${JSON.stringify(HOLD_DOLL_TITLE_SELECTOR)},g);document.querySelectorAll(${JSON.stringify(HOLD_FILL_SELECTOR)}).forEach(function(e){e.textContent=e.textContent.split(${JSON.stringify(HOLD_SPEC_TOKEN)}).join(g)});if(p.source!=='armory')return;var pre=function(h,c){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin=c;l.href=h;document.head.appendChild(l)};pre(t.api+'/v1/characters/'+p.ref.split('/').map(encodeURIComponent).join('/')+'/sim-input','use-credentials');pre('/data/'+t.build+'/items/'+p.classSlug+'.json','anonymous')}catch(e){}})();`;
