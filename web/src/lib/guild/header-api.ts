// web/src/lib/guild/header-api.ts
// The guild header image and tag routes (api/internal/guilds/header.go), the level I perks of guild
// support: officers upload a 4:1 banner (stored 1600 x 400) and set a 2 to 5 character tag. Both
// are kept at any level; the guild page, recruiting card, roster and raid posts show them from
// level I.
import { call, invalidateGuild } from './api';
import { API_BASE_URL } from '../planner/config';

/** The tag rule the API holds too: 2 to 5 letters or digits. */
const TAG = /^[A-Za-z0-9]{2,5}$/;

/** "" when the tag is usable or empty (clears it), else the line to show. */
export function tagError(value: string): string {
  const trimmed = value.trim();
  return trimmed === '' || TAG.test(trimmed) ? '' : 'A tag is 2 to 5 letters or digits.';
}

/** "<FRV>" beside a member's name; "" without a tag. */
export function tagLabel(tag: string | null | undefined): string {
  return tag === null || tag === undefined || tag === '' ? '' : `<${tag}>`;
}

export async function putGuildHeader(
  guildId: number,
  file: File,
  apiBase: string = API_BASE_URL,
): Promise<{ header_url: string }> {
  const body = new FormData();
  body.append('image', file);
  const data = await call<{ header_url: string }>(`/v1/guilds/${guildId}/header`, apiBase, {
    method: 'PUT',
    body,
  });
  invalidateGuild(guildId, apiBase);
  return data;
}

export async function deleteGuildHeader(guildId: number, apiBase: string = API_BASE_URL): Promise<void> {
  await call<null>(`/v1/guilds/${guildId}/header`, apiBase, { method: 'DELETE' }, true);
  invalidateGuild(guildId, apiBase);
}

export async function putGuildTag(
  guildId: number,
  tag: string,
  apiBase: string = API_BASE_URL,
): Promise<string | null> {
  const data = await call<{ tag: string | null }>(`/v1/guilds/${guildId}/tag`, apiBase, {
    method: 'PUT',
    body: { tag: tag.trim() },
  });
  invalidateGuild(guildId, apiBase);
  return data.tag;
}
