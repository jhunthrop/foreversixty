// web/tests/captures/raid-bosses/capture.spec.ts
// Review captures for the 1.60.1.71346 tier's written assignment templates (Chillhowl, Elder
// Tangleclaw, Bandalar, Old Gloomlurker, Priestess of the Eclipse). Not a test of behaviour: it
// opens a planned Barrow Deeps and a planned Hyjal Summit raid with the API's assignments block
// built from Go's templates (TEMPLATES, dumped from api/internal/guilds/raid_assign_templates.go
// into the JSON file CAPTURE_TEMPLATES names) and writes PNGs to
// design/reviews/2026-12-10-raid-bosses/.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, type Page, type Route } from '@playwright/test';
import type { GuildRaidView } from '../../../src/lib/guild/api';
import type { GuildRaidAssignments } from '../../../src/lib/guild/assignments-api';
import { GUILD_ID } from '../../../src/fixtures/guild/mock-guild';
import { gotoHydrated } from '../../e2e/support/hydrated';
import { envelope } from '../../e2e/support/officer-tools';
import {
  BARROW_ID,
  HYJAL_ID,
  NOW,
  ONYXIA_SIGNUPS,
  raidUrl,
  storedRaid,
  stubGuildRaids,
  type RaidStub,
} from '../../e2e/support/guild-raids';

const OUT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../../design/reviews/2026-12-10-raid-bosses',
);
const VIEWPORT_HEIGHT = 1000;
const SETTLE_MS = 400;
const WIDTHS = [390, 1440];

interface TemplateSlot {
  Key: string;
  Label: string;
  Purpose: string;
  Role: 'tank' | 'healer' | 'melee' | 'ranged' | 'any';
  Warning: string;
  Count: number;
}
const TEMPLATES = JSON.parse(readFileSync(process.env.CAPTURE_TEMPLATES ?? '', 'utf8')) as Record<
  string,
  TemplateSlot[]
>;

/** The client's bosses of each zone that have a written template, in the client's order. */
const ZONE_BOSSES: Record<string, { id: number; name: string }[]> = {
  'raid:barrow-deeps': [
    { id: 3491, name: 'Chillhowl' },
    { id: 3486, name: 'Elder Tangleclaw' },
  ],
  'raid:hyjal-summit': [
    { id: 3337, name: 'Bandalar, Summit Guardian' },
    { id: 3338, name: 'Old Gloomlurker' },
    { id: 3341, name: 'Priestess of the Eclipse' },
  ],
};

function block(view: GuildRaidView): GuildRaidAssignments {
  const candidates = view.signups
    .filter((s) => s.state !== 'out')
    .map((s) => ({
      character_key: s.character_key,
      name: s.name,
      class: s.class,
      group: s.group ?? 'ranged',
      state: s.state as 'in' | 'late' | 'bench',
      own: s.own,
    }));
  const pick = (role: string, n: number, skip: Set<string>) =>
    candidates.filter((c) => !skip.has(c.character_key) && (role === 'any' || c.group === role)).slice(0, n);
  const encounters = (ZONE_BOSSES[view.zone] ?? []).map((boss) => {
    const used = new Set<string>();
    const slots = TEMPLATES[String(boss.id)].map((t) => {
      // Fill tanks and healers as a leader would before the pull; leave the rest open.
      const names = t.Role === 'tank' || t.Role === 'healer' ? pick(t.Role, Math.min(t.Count, 1), used) : [];
      names.forEach((c) => used.add(c.character_key));
      return {
        key: t.Key,
        label: t.Label,
        purpose: t.Purpose,
        count: t.Count,
        role: t.Role,
        names: names.map((c) => ({ ...c, off_role: false })),
      };
    });
    const warning = slots
      .filter((s) => s.names.length > 0)
      .map((s) => {
        const tag = TEMPLATES[String(boss.id)].find((t) => t.Key === s.key)?.Warning ?? s.label;
        return `${tag}: ${s.names.map((n) => n.name).join(', ')}`;
      });
    return {
      encounter_id: boss.id,
      name: boss.name,
      raid_zone: view.zone_name,
      slots,
      raid_warning: warning,
      written: true,
    };
  });
  return { encounters, not_in_client: [], candidates, posted_at: null };
}

async function route(page: Page, stub: RaidStub): Promise<void> {
  await page.route(new RegExp(`/v1/guilds/${GUILD_ID}/raids/(\\d+)$`), (r: Route) => {
    if (r.request().method() !== 'GET') return r.fallback();
    const id = Number(/raids\/(\d+)$/.exec(new URL(r.request().url()).pathname)?.[1]);
    const view = stub.view(id);
    return r.fulfill(envelope({ ...view, assignments: block(view) }));
  });
}

const RAIDS = [
  storedRaid({
    id: BARROW_ID,
    zone: 'raid:barrow-deeps',
    zone_name: 'Barrow Deeps',
    title: 'Barrow Deeps',
    starts_at: '2026-12-12T02:00:00Z',
    size: 10,
    notes_html: '',
    notes: '',
    seeds: ONYXIA_SIGNUPS.slice(0, 10),
  }),
  storedRaid({
    id: HYJAL_ID,
    zone: 'raid:hyjal-summit',
    zone_name: 'Hyjal Summit',
    title: 'Hyjal Summit',
    starts_at: '2026-12-14T02:00:00Z',
    size: 20,
    notes_html: '',
    notes: '',
  }),
];

for (const [id, slug] of [
  [BARROW_ID, 'barrow'],
  [HYJAL_ID, 'hyjal'],
] as const) {
  for (const width of WIDTHS) {
    test(`${slug} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      const stub = await stubGuildRaids(page, { viewer: 'officer', officerTools: true, raids: RAIDS });
      await route(page, stub);
      await page.clock.install({ time: NOW });
      await gotoHydrated(page, raidUrl(id), 'raid-page');
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: path.join(OUT_DIR, `${slug}-page-${width}.png`), fullPage: true });
      const sections = page.getByTestId('raid-assignments');
      for (let i = 0; i < (await sections.count()); i += 1) {
        await sections
          .nth(i)
          .screenshot({ path: path.join(OUT_DIR, `${slug}-assignments-${i + 1}-${width}.png`) });
      }
    });
  }
}
