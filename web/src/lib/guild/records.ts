// web/src/lib/guild/records.ts
// The guild's record downloads (Settings, Records card): plain links to the API origin, so they
// work with no script; the file name comes from the API's Content-Disposition.
import { API_BASE_URL } from '../planner/config';

export type ExportKind = 'attendance' | 'loot';

export const RECORD_DOWNLOADS: readonly { kind: ExportKind; label: string }[] = [
  { kind: 'attendance', label: 'Download attendance (CSV)' },
  { kind: 'loot', label: 'Download loot (CSV)' },
];

export function exportHref(guildId: number, kind: ExportKind, apiBase: string = API_BASE_URL): string {
  return `${apiBase}/v1/guilds/${guildId}/export/${kind}.csv`;
}
