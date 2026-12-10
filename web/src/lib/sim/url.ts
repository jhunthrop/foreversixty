// web/src/lib/sim/url.ts
// /sim's URL state. The page is static and the island reads the query, exactly as the
// report reads ?fight=, so a link to "sim this fight" or "sim this character" is a plain URL a
// player can paste.
//
// Everything here is validated against a fixed vocabulary: the query is attacker-controlled
// and the values reach fetch() paths.
import type { SimRequest, SourceKind } from './types';

/** The sources a link may name (raid first: no shared build, no hand-typed code). */
export const SOURCES: readonly SourceKind[] = ['armory', 'addon', 'fight'];
const MODES = ['sim', 'compare'] as const;
export type SimMode = (typeof MODES)[number];

/** A character key is about 40, a fight ref 14. 128 is generous and finite. */
const MAX_REF = 128;

/**
 * An addon export's FS1 code, version 2 (contract 7): three tree strings, seventeen gear entries,
 * and optionally a bag list, a bank list, named sets and named loadouts -- a full bank is
 * several thousand characters on its own (`fs1.ts`'s own comment on `MAX_CODE_LENGTH`).
 * `fs1.ts`'s own decoder refuses anything over `MAX_CODE_LENGTH` for the same reason; this
 * mirrors that bound rather than importing it, since url.ts only ever needs to cap an
 * attacker-controlled query string before the code reaches a decoder at all. Exported so
 * a test can assert against it rather than hardcoding the number twice.
 *
 * This is deliberately larger than `MAX_REQUEST_PARAM`'s ~8 KB browser/proxy ceiling below,
 * because it protects a different link: `?source=addon&code=` is the setup paste box's "Open in
 * simulator", a one-way pointer at an export string, not the request-sharing path (`?req=`,
 * contract 9) that has to survive being pasted into every chat client and proxy unmodified.
 * A `?code=` link big enough to approach either bound is already a rare, large export; if a
 * browser or proxy truncates it in transit, `decodeFS1` reports why, the same as it does
 * for every other malformed input, rather than misreading a partial code as a smaller one.
 */
export const MAX_CODE = 16_384;

/**
 * A base64url request is about a third larger than its JSON, and a real single-run request
 * is two to three kilobytes, so this leaves a comfortable margin under the ~8 KB every
 * browser and proxy handles. A request past it is shared by its saved id instead
 * (contract 9), which the drawer says in so many words.
 */
export const MAX_REQUEST_PARAM = 8192;

export interface SimState {
  source: SourceKind | '';
  ref: string;
  /** An FS1 code: an addon export (`source=addon`) or a BiS set's link (no source). */
  code: string;
  /** A whole request, base64url-encoded: the drawer's share link (design 8). */
  req: string;
  mode: SimMode;
  /** The fight compare mode is comparing against: "<report_id>:<fight_index>". */
  fight: string;
  /** `run=1`: start the run as soon as the character loads. A "View ranking sim" link (the tier
   *  list, the BiS band) opens a published number to see it reproduced, not to edit a setup. */
  run: boolean;
  /** `keep=1`: the link opens a character the reader is viewing (another player's character
   *  page, a report's player), so loading it leaves the reader's header character alone. */
  keep: boolean;
}

export function defaultSimState(): SimState {
  return { source: '', ref: '', code: '', req: '', mode: 'sim', fight: '', run: false, keep: false };
}

function bounded(value: string | null, max: number): string {
  if (value === null || value.length > max) return '';
  return value;
}

export function parseSimState(search: string): SimState {
  const params = new URLSearchParams(search);
  const raw = params.get('source');
  const source = SOURCES.includes(raw as SourceKind) ? (raw as SourceKind) : '';
  const mode = params.get('mode');
  return {
    source,
    ref: bounded(params.get('ref'), MAX_REF),
    // A code travels bare (a BiS set: the raid build in its gear) or as an addon export; a
    // code beside any other source (a shared planner build) is ignored.
    code: raw === null || raw === 'addon' ? bounded(params.get('code'), MAX_CODE) : '',
    req: bounded(params.get('req'), MAX_REQUEST_PARAM),
    mode: MODES.includes(mode as SimMode) ? (mode as SimMode) : 'sim',
    fight: bounded(params.get('fight'), MAX_REF),
    run: params.get('run') === '1',
    keep: params.get('keep') === '1',
  };
}

export function simSearch(state: SimState): string {
  const params = new URLSearchParams();
  if (state.source !== '') params.set('source', state.source);
  if (state.ref !== '') params.set('ref', state.ref);
  if (state.code !== '') params.set('code', state.code);
  if (state.req !== '') params.set('req', state.req);
  if (state.mode !== 'sim') params.set('mode', state.mode);
  if (state.fight !== '') params.set('fight', state.fight);
  if (state.run) params.set('run', '1');
  if (state.keep) params.set('keep', '1');
  const query = params.toString();
  return query === '' ? '' : `?${query}`;
}

export function withSimState(state: SimState, patch: Partial<SimState>): SimState {
  return { ...state, ...patch };
}

/** UTF-8 bytes to base64url, no padding: a chat client must not mangle a share link. */
function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function fromBase64Url(value: string): string {
  const padded = value.replaceAll('-', '+').replaceAll('_', '/');
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** The request as a query value, or null when it is past the budget. */
export function encodeRequestParam(request: SimRequest): string | null {
  const encoded = toBase64Url(JSON.stringify(request));
  return encoded.length > MAX_REQUEST_PARAM ? null : encoded;
}

/**
 * Whether `value` has the top-level shape of a `SimRequest`: every required field present
 * and of the right primitive kind. This is a shape check, not validation -- it does not
 * look inside `character`, `source` or `encounter`, does not check `spec` against a known
 * list, and does not run the engine's own rules (contract 10.2's `Validate`, which still
 * owns whether the request is legal). It exists only so a query string nobody controls
 * cannot reach `applyRequest` looking enough like a request to start mutating page state
 * before some deeper, unanticipated field access throws.
 */
function looksLikeRequest(value: object): value is SimRequest {
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.engine_version === 'string' &&
    typeof candidate.spec === 'string' &&
    typeof candidate.source === 'object' &&
    candidate.source !== null &&
    typeof candidate.character === 'object' &&
    candidate.character !== null &&
    typeof candidate.encounter === 'object' &&
    candidate.encounter !== null &&
    typeof candidate.iterations === 'number' &&
    typeof candidate.random_seed === 'number'
  );
}

/**
 * A query value back into a request, or null: empty, over budget, not base64url, not JSON,
 * not an object, or missing (or wrongly typed) one of `SimRequest`'s required top-level
 * fields -- `looksLikeRequest` above. This refuses anything that cannot plausibly be a
 * request; it is not a substitute for the engine's own Validate, which the paste-and-apply
 * path in the drawer still runs and this bootstrap path does not (design 8's link is meant
 * to reproduce a request instantly, without a round trip through the engine first).
 */
export function decodeRequestParam(value: string): SimRequest | null {
  if (value === '' || value.length > MAX_REQUEST_PARAM) return null;
  try {
    const parsed: unknown = JSON.parse(fromBase64Url(value));
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    return looksLikeRequest(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Matches the contract's sim_id: 12 lowercase base32 characters. */
export const SIM_ID_PATTERN = /^\/sim\/([a-z2-7]{12})\/?$/;

export function simIdFrom(pathname: string): string {
  return SIM_ID_PATTERN.exec(pathname)?.[1] ?? '';
}

/**
 * The armory-source href for a stored character (spec 2026-09-24 §2.1: the hero's own
 * "Sim {name}" button uses this exact call, byte-identical to what LandingState.svelte's
 * row links already build). The one place `?source=armory&ref=<key>` is assembled.
 */
export function armorySimHref(characterKey: string): string {
  return `/sim${simSearch(withSimState(defaultSimState(), { source: 'armory', ref: characterKey }))}`;
}
