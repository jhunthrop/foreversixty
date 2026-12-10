import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { COMING_UP_IDS } from './lib/changelog/coming-up';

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

export const collections = { pages, changelog };
