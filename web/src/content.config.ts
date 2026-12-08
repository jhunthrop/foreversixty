import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { COMING_UP_IDS } from './lib/changelog/coming-up';
import { SPEC_BY_KEY } from './lib/sim/specs';

export const sourceKinds = ['blizzard', 'datamined', 'community', 'site'] as const;
export const confidences = ['confirmed', 'single-source', 'inferred'] as const;

export const sourceSchema = z.object({
  label: z.string().min(1),
  url: z.url(),
  kind: z.enum(sourceKinds),
});

export const factSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(200).optional(),
  updated: z.coerce.date(),
  /** Absent on a page that makes no claim about the world (the legal pages): no status line. */
  confidence: z.enum(confidences).optional(),
  sources: z.array(sourceSchema).min(1),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: factSchema,
});

export const changelogSchema = factSchema.extend({
  date: z.coerce.date(),
  kind: z.enum(sourceKinds),
  note: z.string().optional(),
  /** The Coming up row this entry reports as happened; the row drops from the block. */
  covers: z.enum(COMING_UP_IDS).optional(),
});

const changelog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/changelog' }),
  schema: changelogSchema,
});

// Exported (not just used inline below) so a plain Node test can validate a guide's raw
// frontmatter against the exact same schema without going through Astro's content layer --
// `getCollection` needs the dev/build pipeline and returns nothing under plain `vitest run`,
// for every collection in this file, not only this one (see src/content/guides/_sections.test.ts).
/** A search result shows about this many characters of a meta description, then cuts it off. */
export const META_DESCRIPTION_MAX = 160;

/** One non-default playstyle's guide data (survival playstyles spec 9.2): the default style keeps
 *  `build`, `raidBuild`, `buildWhy` and `statPriority`; a style is level 60 by definition, so it
 *  has one build and no raid build. `builds.test.ts` decodes each code like `build`. */
export const guideStyleSchema = z.object({
  build: z.string(),
  buildWhy: z.string().max(64).optional(),
  statPriority: z.array(z.string()).default([]),
  /** The style's priority by spell id, the plate's middle column until the style's own APL
   *  publishes a rotation (survival playstyles 4.1). One short clause each, sentence case; `icon`
   *  (a shipped icon name) only for a spell the data has none for (Auto Shot). */
  priority: z
    .array(
      z.object({
        spell: z.number().int().positive(),
        clause: z.string().max(60),
        icon: z
          .string()
          .regex(/^[a-z0-9_]+$/)
          .optional(),
      }),
    )
    .default([]),
});

export type GuideStyle = z.infer<typeof guideStyleSchema>;

const guideFields = factSchema.extend({
  /** The guide's meta description, so it must fit a search snippet whole. */
  description: z.string().min(1).max(META_DESCRIPTION_MAX).optional(),
  classSlug: z.string(),
  // Present on every spec guide (e.g. `warrior/fury`), absent on a class landing page
  // (`warrior/index`), which covers the whole class rather than one tree.
  spec: z.string().optional(),
  role: z.enum(['dps', 'healer', 'tank']).optional(),
  /** An FS1 code for this spec's recommended build (spec guides only). `[spec].astro`
   *  decodes it to light the embedded read-only tree and to build the "Load this build" /
   *  "Sim this build" links; `_sections.test.ts`'s own SSR test decodes every one and checks
   *  it names this guide's own class and stays legally reachable within 51 points. */
  build: z.string().optional(),
  /** An FS1 code for the raid build (spec guides only): the build the raid-ready preset's
   *  level-60 entry is simmed on, which the BiS ranker reads for that entry alone. Absent when
   *  the raid search found nothing better than `build`, so the leveling build is also the
   *  raid build. Same legality rules as `build`; `builds.test.ts` checks it the same way. */
  raidBuild: z.string().optional(),
  buildWhy: z.string().max(64).optional(),
  raidBuildWhy: z.string().max(64).optional(),
  /** Race slugs (races.json's own `slug`) this guide calls a strong pick, in the order the
   *  guide's own Races prose names them. RacePillRow.astro marks these among the class's
   *  full legal race list; an empty array (the default, and every class landing page's
   *  value) marks none. */
  recommendedRaces: z.array(z.string()).default([]),
  /** Further races the Races prose calls a pick (Survival's "Orc and Troll are level for the
   *  Horde"): tagged Recommended in the Racials lane beside `recommendedRaces`, which the BiS
   *  ranker reads as exactly one race per faction and so cannot carry them (guides 0A). */
  alsoRecommendedRaces: z.array(z.string()).default([]),
  /** The set of stats this guide's own Stat priority section covers. StatPriorityPills.astro
   *  still renders these as a numbered pill row in this array's own order, but that order is
   *  no longer authoritative (live-numbers lane, 2026-10-06): `GuideStatTable.astro` renders
   *  the real per-point order from this band's own sim weights (`railStatRows`), which can
   *  and does disagree with this array -- the sim re-ranks nightly, this array does not. Only
   *  the SET of stats named here still matters; do not read this array's order as a ranking. */
  statPriority: z.array(z.string()).default([]),
  /** The spec's other playstyles, keyed by style id from data/curated/specs.json. */
  styles: z.record(z.string(), guideStyleSchema).optional(),
});

/** Refuses a `styles` key the spec does not name as a non-default style. */
export const guideSchema = guideFields.superRefine((guide, ctx) => {
  if (guide.styles === undefined) return;
  const spec = guide.spec === undefined ? undefined : SPEC_BY_KEY[`${guide.classSlug}-${guide.spec}`];
  const known = new Set((spec?.styles ?? []).filter((style) => !style.default).map((style) => style.id));
  for (const id of Object.keys(guide.styles)) {
    if (!known.has(id)) {
      ctx.addIssue({
        code: 'custom',
        path: ['styles', id],
        message: `style ${id} is not a non-default style of ${guide.classSlug}-${guide.spec ?? '?'}`,
      });
    }
  }
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: guideSchema,
});

export const collections = { pages, changelog, guides };
