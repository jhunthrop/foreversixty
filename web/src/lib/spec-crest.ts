// web/src/lib/spec-crest.ts
// The one place a spec crest's image is chosen (book redesign plan D1, DESIGN-SYSTEM tenet 2): the
// client's own spec icon (its talent tree's TalentTab icon, or the form spell's for Feral and Feral
// Bear, lib/sim/specs.ts `icon`) as the circular HD crest, so Arms and Fury, or the three Hunter
// specs, never share their class's picture. tools/art/spec_icons.py writes the files: Real-ESRGAN 4x,
// bezel cropped, the whole icon at an 80% fit over its own blurred, darkened disc, 128 px lossy WebP.
// The ring is drawn by styles/crest.css's `.crest`, as for the class crests.
import type { ClassSlug } from './ui/primitives';

/** The size every spec crest file is written at (tools/art/spec_icons.py OUT_PX). */
export const SPEC_CREST_PX = 128;

const SPEC_SLUG = /^[a-z]+(?:-[a-z]+)*$/;

/** The HD crest for one spec, by its class and spec slug ('warrior', 'fury'; 'druid', 'feral-bear'). */
export function specCrestSrc(cls: ClassSlug, spec: string): string {
  if (!SPEC_SLUG.test(spec)) throw new Error(`specCrestSrc: "${spec}" is not a spec slug`);
  return `/icons/hd/specs/${cls}-${spec}.webp`;
}
