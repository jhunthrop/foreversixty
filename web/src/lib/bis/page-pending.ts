// web/src/lib/bis/page-pending.ts
// The BiS page's head script: a deep link with a non-default state (a ?band= or other state
// param, a `#levels-20-29` band hash, the legacy #band-<faction>-<band> hash, or a remembered Sources choice) marks
// html[data-bis-pending], which hides the regions that change (geometry kept) until the island
// applies the state on mount, so the default render never visibly swaps. A failed hydration
// must never leave the page blank, so the mark clears itself after PENDING_TIMEOUT_MS.
//
// The spec page (/bis/<class>/<spec>, no band in its URL) also opens on the selected character's
// band and faction (follow-selector-client.ts). When the cached `/v1/me` (lib/data/query.ts's
// persisted entry, trusted only beside the session cookie) says the pointer's character is this
// class at another band or faction, the script marks the page pending with PENDING_FOLLOW, so the
// default band is never painted and then swapped, and preloads the page's full data, which the
// island fetches on mount to draw that band. The control bar shows that band in the first paint:
// the server hands the bar every faction and band shows (lib/bis/bar-groups.ts bisBarStates), and
// the script adds a style, live only while the page is pending, that marks the character's band
// and faction, writes the phone line and drops a Profile group the band does not have. The race
// and Sources keep their room and wait for the island (BisSpecPage.svelte). The exact decision (the spec rule, the band) stays
// with follow-selector-run.ts, which releases a PENDING_FOLLOW hold at once when it keeps the
// default. No network is asked before first paint for anyone without a stored character.
import { CURRENT_CHARACTER_STORAGE_KEY } from '../current-character-events';
import { BAND_STEP, MAX_BAND, MIN_BAND } from './band-levels';
import { STATE_PARAMS } from './page-state';
import { SOURCES_STORAGE_KEYS } from './source-store';
import { FOLLOW_ATTRIBUTE, PENDING_ATTRIBUTE, PENDING_FOLLOW } from './follow-hold';
import type { BisBarState } from './bar-groups';

export { PENDING_ATTRIBUTE };
const PENDING_TIMEOUT_MS = 4000;
/** The page's control bar (BisSpecPage.svelte's ControlBar testid). */
export const BIS_CONTROLS_TESTID = 'bis-controls';
/** The bar while the page is pending: the head script's style applies under it alone. */
const PENDING_BAR = `html[${PENDING_ATTRIBUTE}] [data-testid="${BIS_CONTROLS_TESTID}"]`;

/** What the spec page hands the head script (`data-*` on its tag); a band page hands none. */
export interface BisFollowHint {
  /** lib/data/query.ts storageKey of the `/v1/me` query. */
  meStorageKey: string;
  classSlug: string;
  /** The band and faction the server rendered. */
  band: number;
  faction: string;
  /** The bar at every faction and band the page carries (bisBarStates). */
  states: Readonly<Record<string, BisBarState>>;
  /** The page's full data (every band), which the island fetches on mount. */
  dataHref: string;
}

/** The head script tag's attributes for a spec page's follow hint. */
export function bisFollowAttributes(hint: BisFollowHint): Record<string, string> {
  return {
    'data-me-key': hint.meStorageKey,
    'data-class': hint.classSlug,
    'data-band': String(hint.band),
    'data-faction': hint.faction,
    'data-states': JSON.stringify(hint.states),
    'data-href': hint.dataHref,
  };
}

// The bar's style for the character's band `b`, faction `f` and bar state `st` (in FOLLOW's scope):
// every Level and Faction item unmarked, then the character's two marked as the selected item is
// (ui/segmented.css's --seg-* look); the phone line's text; no Profile group where the band has none.
const BAR_STYLE = `var P=${JSON.stringify(PENDING_BAR)},y=document.createElement('style');y.textContent=P+' [data-param=band] .ui-seg-item,'+P+' [data-param=faction] .ui-seg-item{color:var(--seg-off);box-shadow:none}'+P+' [data-param=band] [data-value="'+b+'"],'+P+' [data-param=faction] [data-value="'+f+'"]{color:var(--seg-on);box-shadow:var(--seg-on-mark)}'+P+' .ui-cbar-toggle>span:first-child{font-size:0}'+P+' .ui-cbar-toggle>span:first-child::before{font-size:var(--cbar-toggle-size);content:'+JSON.stringify(st.summary)+'}'+(st.profile?'':P+' .ui-cbar-group:has(>[data-param=preset]){display:none}');document.head.appendChild(y);`;

// The follow hint, run only when the URL names no state. Mirrors heroCharacter (an armory
// pointer by key, an addon or code pointer by the name its label carries and its class) and
// bandForLevel (hover.ts); follow-selector-run.ts makes the real decision after it.
const FOLLOW = `var t=document.currentScript.dataset;if(t.class&&/(?:^|;\\s*)fs_csrf=[^;]+/.test(document.cookie)){var c=JSON.parse(localStorage.getItem(${JSON.stringify(
  CURRENT_CHARACTER_STORAGE_KEY,
)})),e=JSON.parse(localStorage.getItem(t.meKey)),m=e&&e.data&&e.data.characters;if(c&&m){var n=c.label.split(' · ')[0].trim().toLowerCase(),slug=function(s){return String(s).trim().toLowerCase().replace(/\\s+/g,'-')},h=m.filter(function(x){return c.source==='armory'?x.key===c.ref:(c.source==='addon'||c.source==='code')&&slug(x.name)===slug(n)&&String(x.class).toLowerCase()===c.classSlug})[0];if(h&&String(h.class).toLowerCase()===t.class){var b=typeof h.level==='number'?Math.floor(Math.min(${MAX_BAND},Math.max(${MIN_BAND},h.level))/${BAND_STEP})*${BAND_STEP}:Number(t.band),f=h.faction||t.faction,st=JSON.parse(t.states)[f+'-'+b];if(st&&(b!==Number(t.band)||f!==t.faction)){q='${PENDING_FOLLOW}';document.documentElement.setAttribute('${FOLLOW_ATTRIBUTE}','');var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='anonymous';l.href=t.href;document.head.appendChild(l);${BAR_STYLE}}}}}`;

export const BIS_PENDING_SCRIPT = `(function(){try{var d=document.documentElement,s=new URLSearchParams(location.search),q=null,p=${JSON.stringify(
  STATE_PARAMS,
)}.some(function(k){return s.has(k)})||/^#(band|levels)-/.test(location.hash);if(p)q='';else{try{${FOLLOW}}catch(e){}var k=${JSON.stringify(
  SOURCES_STORAGE_KEYS,
)};for(var i=0;i<k.length;i++)if(localStorage.getItem(k[i])!==null)q=''}if(q!==null){d.setAttribute('${PENDING_ATTRIBUTE}',q);setTimeout(function(){d.removeAttribute('${PENDING_ATTRIBUTE}')},${PENDING_TIMEOUT_MS})}}catch(e){}})();`;
