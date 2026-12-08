// web/src/lib/support-api.ts
// The guild support routes (api/internal/support/handler.go): the public view, Checkout, change,
// cancel and the Discord Supporter role. The routes 404 when SUPPORT_ENABLED is off, so a 404 on
// the view reads as "support is not available" (null) and every surface hides its support parts.
import { call, GuildApiError } from './guild/api';
import { API_BASE_URL } from './planner/config';
import type { SupportThreshold } from './support';

export interface Supporter {
  character: string;
  class: string;
  boosts: number;
  /** The highest level of any guild the character supports: their badge. */
  level: number;
}

export interface SupportMine {
  character: string;
  boosts: number;
  status: string;
  renews_at: string | null;
  cancel_at_period_end: boolean;
}

/** GET /v1/guilds/{id}/support. */
export interface SupportView {
  level: number;
  boosts: number;
  override: number | null;
  supporter_role_id: string | null;
  next: { level: number; boosts_needed: number } | null;
  supporters: Supporter[];
  mine: SupportMine | null;
  price_cents: number;
  currency: string;
  max_boosts: number;
  levels: SupportThreshold[];
  perks: Record<string, string[]>;
}

export interface CheckoutBody {
  character_key: string;
  boosts: number;
  code?: string;
}

const NOT_FOUND = 404;
/** One view per guild per minute across the nav card, the header and the tab. */
const VIEW_TTL_MS = 60 * 1000;

const cache = new Map<string, { at: number; view: Promise<SupportView | null> }>();

const supportPath = (guildId: number): string => `/v1/guilds/${guildId}/support`;

/** The guild's support, or null when support is off on this deployment (404). */
export function fetchGuildSupport(
  guildId: number,
  apiBase: string = API_BASE_URL,
): Promise<SupportView | null> {
  const key = `${apiBase}|${guildId}`;
  const hit = cache.get(key);
  if (hit !== undefined && Date.now() - hit.at < VIEW_TTL_MS) return hit.view;
  const view = call<SupportView>(supportPath(guildId), apiBase).catch((error: unknown) => {
    if (error instanceof GuildApiError && error.status === NOT_FOUND) return null;
    cache.delete(key);
    throw error;
  });
  cache.set(key, { at: Date.now(), view });
  return view;
}

/** Reads the guild's support into `onView` (null where support is off, while it loads or when the read
 *  fails: support is an extra on every guild surface, so a failed read hides it, never breaks the
 *  page). Answers the cleanup that drops a late answer; an `$effect` returns it. */
export function watchGuildSupport(
  guildId: number | null | undefined,
  onView: (view: SupportView | null) => void,
): () => void {
  if (guildId === null || guildId === undefined) return () => undefined;
  let live = true;
  fetchGuildSupport(guildId)
    .then((view) => {
      if (live) onView(view);
    })
    .catch(() => undefined);
  return () => {
    live = false;
  };
}

/** A support read as a surface draws it (book spec 3.0): in flight, answered (null where support is
 *  off), or failed. */
export type SupportRead =
  | { status: 'loading' }
  | { status: 'ready'; view: SupportView | null }
  | { status: 'error' };

/** Reads the guild's support into `onRead`, starting with `loading`, so the nav card and the bar's
 *  Boost can hold their final size and show a failure (the bar's panel owns its "did not load").
 *  Answers the cleanup that drops a late answer; an `$effect` returns it. */
export function watchGuildSupportRead(guildId: number, onRead: (read: SupportRead) => void): () => void {
  let live = true;
  onRead({ status: 'loading' });
  fetchGuildSupport(guildId).then(
    (view) => {
      if (live) onRead({ status: 'ready', view });
    },
    () => {
      if (live) onRead({ status: 'error' });
    },
  );
  return () => {
    live = false;
  };
}

function remember(guildId: number, view: SupportView, apiBase: string): SupportView {
  cache.set(`${apiBase}|${guildId}`, { at: Date.now(), view: Promise.resolve(view) });
  return view;
}

/** Starts Stripe Checkout; the caller sends the browser to the returned URL. */
export async function startSupportCheckout(
  guildId: number,
  body: CheckoutBody,
  apiBase: string = API_BASE_URL,
): Promise<string> {
  const data = await call<{ url: string }>(`${supportPath(guildId)}/checkout`, apiBase, {
    method: 'POST',
    body,
  });
  return data.url;
}

/** Changes the viewer's boosts (also clears a pending cancel); answers the fresh view. */
export async function changeSupport(
  guildId: number,
  boosts: number,
  apiBase: string = API_BASE_URL,
): Promise<SupportView> {
  const view = await call<SupportView>(supportPath(guildId), apiBase, { method: 'PATCH', body: { boosts } });
  return remember(guildId, view, apiBase);
}

/** Stops renewal at the end of the paid month; answers the fresh view. */
export async function cancelSupport(guildId: number, apiBase: string = API_BASE_URL): Promise<SupportView> {
  const view = await call<SupportView>(supportPath(guildId), apiBase, { method: 'DELETE' });
  return remember(guildId, view, apiBase);
}

/** Sets the guild's Discord Supporter role ("" clears it). */
export async function setSupporterRole(
  guildId: number,
  roleId: string,
  apiBase: string = API_BASE_URL,
): Promise<string> {
  const data = await call<{ role_id: string }>(`${supportPath(guildId)}/discord-role`, apiBase, {
    method: 'PUT',
    body: { role_id: roleId },
  });
  cache.delete(`${apiBase}|${guildId}`);
  return data.role_id;
}

/** Tests only. */
export function clearSupportCache(): void {
  cache.clear();
}
