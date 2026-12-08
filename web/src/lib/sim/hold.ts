// web/src/lib/sim/hold.ts
// /sim while it restores the stored character (owner 2026-12-07: "a page loads, then it loads
// again with the user's context"). With a pointer and no load named in the URL, /sim no longer
// paints the signed-out landing and then swaps: the page shell and the island both draw the
// character's holding state (components/sim/SimHolding.svelte: its name, its crest, the head and
// the gear at their ready geometry), and the character fills it in place.
//
// `holdsForPointer` is the island's rule (decideBootstrap: a pointer is restored only when the URL
// names no request, code or source). SIM_HOLD_SCRIPT is the shell's copy of it, inline before
// first paint since an inline script cannot import; hold.test.ts runs both over the same cases.
// For an armory pointer the script also starts the two fetches the restore waits on longest --
// the character's sim-input and its class's item file -- as preloads, so they run while the
// island's chunks load instead of after them. Nobody without a stored pointer gets either.
import { pointerNameOf } from '../account/hero-character';
import { CURRENT_CHARACTER_STORAGE_KEY } from '../current-character-events';
import { CURRENT_CHARACTER_SOURCES, type CurrentCharacter } from '../current-character';
import { decideBootstrap } from './character-bootstrap';
import { classDisplayName } from './spec-label';
import { SOURCES, parseSimState } from './url';

/** html[data-sim-hold]: the shell draws the holding state instead of the landing. */
export const HOLD_ATTRIBUTE = 'data-sim-hold';
/** The holding head's title (SimHolding.svelte), whose text the shell script sets to the name. */
export const HOLD_NAME_SELECTOR = '[data-testid="sim-hold"] h1';

/** Whether /sim opens on the stored character: the URL loads nothing of its own. */
export function holdsForPointer(search: string, pointer: CurrentCharacter | null): boolean {
  const state = parseSimState(search);
  if (state.mode === 'compare') return false;
  const url = { code: state.code, source: state.source, ref: state.ref, hasRequest: state.req !== '' };
  return decideBootstrap(url, pointer).restored;
}

/** The holding head's title: the pointer's name, or its class for an export that names nobody. */
export function holdName(pointer: CurrentCharacter): string {
  return pointerNameOf(pointer) || classDisplayName(pointer.classSlug);
}

/** The shell script tag's attributes: where the sim-input and the item files live. */
export function holdScriptAttributes(apiBase: string, build: string): Record<string, string> {
  return { 'data-api': apiBase, 'data-build': build };
}

export const SIM_HOLD_SCRIPT = `(function(){try{var t=document.currentScript.dataset,p=JSON.parse(localStorage.getItem(${JSON.stringify(
  CURRENT_CHARACTER_STORAGE_KEY,
)})),s=new URLSearchParams(location.search),src=s.get('source');if(!p||typeof p.label!=='string'||typeof p.classSlug!=='string'||typeof p.ref!=='string'||${JSON.stringify(
  CURRENT_CHARACTER_SOURCES,
)}.indexOf(p.source)===-1)return;if(s.get('mode')==='compare'||s.get('req')||s.get('code')||(${JSON.stringify(
  SOURCES,
)}.indexOf(src)!==-1&&s.get('ref')))return;if(p.source==='armory'&&p.ref.split('/').length!==3)return;var n=p.label.split(' · ')[0].trim();if(n.toLowerCase()===p.classSlug.toLowerCase())n='';if(n==='')n=p.classSlug.charAt(0).toUpperCase()+p.classSlug.slice(1);document.documentElement.setAttribute('${HOLD_ATTRIBUTE}','');document.querySelectorAll(${JSON.stringify(HOLD_NAME_SELECTOR)}).forEach(function(e){e.textContent=n});if(p.source!=='armory')return;var pre=function(h,c){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin=c;l.href=h;document.head.appendChild(l)};pre(t.api+'/v1/characters/'+p.ref.split('/').map(encodeURIComponent).join('/')+'/sim-input','use-credentials');pre('/data/'+t.build+'/items/'+p.classSlug+'.json','anonymous')}catch(e){}})();`;
